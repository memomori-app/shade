import { dirname, resolve } from 'node:path'
import ts from 'typescript'

export type Prop = {
  name: string
  type: string
  required: boolean
  initial?: string
  options?: string[]
}

export type ComponentProps = {
  props: Prop[]
  inherited: Prop[]
  element?: string
}

const ELEMENTS: Record<string, string> = {
  HTMLAnchorElement: 'a',
  HTMLButtonElement: 'button',
  HTMLDivElement: 'div',
  HTMLInputElement: 'input',
  HTMLParagraphElement: 'p',
}

const COMMON = new Set([
  'AriaAttributes',
  'Attributes',
  'DOMAttributes',
  'HTMLAttributes',
])

const root = resolve(import.meta.dirname, '..')

export function createPropsReader() {
  let program: ts.Program | undefined

  return (file: string): Record<string, ComponentProps> => {
    program ??= createProgram()
    const checker = program.getTypeChecker()
    const module = checker.getSymbolAtLocation(program.getSourceFile(file)!)
    if (!module) return {}
    return Object.fromEntries(
      checker.getExportsOfModule(module).flatMap((exported) => {
        const component = readComponent(checker, exported)
        return component ? [component] : []
      }),
    )
  }
}

function createProgram() {
  const path = resolve(root, 'tsconfig.json')
  const { options } = ts.parseJsonConfigFileContent(
    ts.readConfigFile(path, ts.sys.readFile).config,
    ts.sys,
    dirname(path),
  )
  return ts.createProgram(
    ts.sys.readDirectory(resolve(root, 'src'), ['.tsx'], ['**/*.test.tsx']),
    options,
  )
}

function declarationOf(checker: ts.TypeChecker, symbol: ts.Symbol) {
  const target =
    symbol.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(symbol)
      : symbol
  return target.declarations?.find(ts.isFunctionDeclaration)
}

function readComponent(
  checker: ts.TypeChecker,
  exported: ts.Symbol,
): [string, ComponentProps] | undefined {
  const declaration = declarationOf(checker, exported)
  const name =
    exported.name === 'default' ? declaration?.name?.text : exported.name
  if (!declaration || !name || !/^[A-Z]/.test(name)) return
  const parameter = declaration.parameters[0]
  if (!parameter) return [name, { props: [], inherited: [] }]

  const defaults = readDefaults(checker, declaration)
  const type = checker.getTypeAtLocation(parameter)
  const read = (symbol: ts.Symbol) =>
    readProp(checker, symbol, parameter, defaults)
  const symbols = checker.getPropertiesOfType(type)
  const [own, inherited] = [true, false].map((wanted) =>
    symbols.filter((symbol) => isOwn(symbol) === wanted).map(read),
  ) as [Prop[], Prop[]]
  const element = elementOf(checker, symbols, parameter)
  const named = new Set(symbols.filter(isNamed).map((symbol) => symbol.name))
  return [
    name,
    {
      props: own,
      inherited: inherited.filter((prop) => named.has(prop.name)),
      element,
    },
  ]
}

function isNamed(symbol: ts.Symbol) {
  return (
    symbol.name === 'children' ||
    !symbol.declarations?.some(
      ({ parent }) =>
        ts.isInterfaceDeclaration(parent) && COMMON.has(parent.name.text),
    )
  )
}

function isOwn(symbol: ts.Symbol) {
  return !symbol.declarations?.every((declaration) =>
    declaration.getSourceFile().fileName.includes('/node_modules/'),
  )
}

function elementOf(
  checker: ts.TypeChecker,
  symbols: ts.Symbol[],
  location: ts.Node,
) {
  const ref = symbols.find((symbol) => symbol.name === 'ref')
  if (!ref) return
  const type = checker.typeToString(
    checker.getTypeOfSymbolAtLocation(ref, location),
  )
  return ELEMENTS[/HTML\w*Element/.exec(type)?.[0] ?? '']
}

function readProp(
  checker: ts.TypeChecker,
  symbol: ts.Symbol,
  location: ts.Node,
  defaults: Map<string, string>,
): Prop {
  const type = checker.getNonNullableType(
    checker.getTypeOfSymbolAtLocation(symbol, location),
  )
  const options = literalsOf(type)
  const written = symbol.declarations?.find(ts.isPropertySignature)?.type
  return {
    name: symbol.name,
    type:
      options?.map((option) => `'${option}'`).join(' | ') ??
      tidy(written?.getText() ?? checker.typeToString(type)),
    required: !(symbol.flags & ts.SymbolFlags.Optional),
    initial: defaults.get(symbol.name),
    options,
  }
}

function tidy(type: string) {
  const text = type
    .replaceAll(/\s+/g, ' ')
    .replaceAll('React.', '')
    .replace(/ \| undefined$/, '')
  return /^\(\(.*\)$/.test(text) ? text.slice(1, -1) : text
}

function literalsOf(type: ts.Type) {
  const types = type.isUnion() ? type.types : [type]
  return types.every((member) => member.isStringLiteral())
    ? types.map((member) => (member as ts.StringLiteralType).value)
    : undefined
}

function readDefaults(
  checker: ts.TypeChecker,
  declaration: ts.FunctionDeclaration,
): Map<string, string> {
  const parameter = declaration.parameters[0]!.name
  if (ts.isObjectBindingPattern(parameter))
    return new Map(
      parameter.elements.flatMap((element) =>
        element.initializer
          ? [
              [
                (element.propertyName ?? element.name).getText(),
                element.initializer.getText(),
              ],
            ]
          : [],
      ),
    )
  const inner = componentTaking(declaration, parameter.getText())
  const symbol = inner && checker.getSymbolAtLocation(inner)
  const next = symbol && declarationOf(checker, symbol)
  return next?.parameters.length ? readDefaults(checker, next) : new Map()
}

function componentTaking(node: ts.Node, props: string): ts.Node | undefined {
  if (
    ts.isJsxSpreadAttribute(node) &&
    node.expression.getText() === props &&
    ts.isIdentifier(node.parent.parent.tagName)
  )
    return node.parent.parent.tagName
  return ts.forEachChild(node, (child) => componentTaking(child, props))
}
