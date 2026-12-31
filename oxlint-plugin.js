const layout =
  /^(flex(-row|-col|-wrap)?|gap-(0\.5|1|1\.5|2|3|4|6|8|12)|items-(start|center|end|baseline)|justify-(center|end|between)|flex-1)$/

const type =
  /^(font-(medium|semibold)|uppercase|tracking-widest|tabular-nums|block|truncate|m-0)$/
const size = /^text-(xs|sm|base|lg)$/
const color = /^text-(muted|foreground|danger)$/
const pairs =
  /^(text-(lg|base|sm) text-foreground|text-(sm|xs) text-muted|text-sm text-danger)$/

function advice(classes) {
  if (classes.includes('flex') && classes.every((name) => layout.test(name)))
    return 'Lay this out with Flex, Stack or Center from Shade.'
  const pair = [
    classes.find((name) => size.test(name)),
    classes.find((name) => color.test(name)),
  ].join(' ')
  if (
    pairs.test(pair) &&
    classes.every(
      (name) => size.test(name) || color.test(name) || type.test(name),
    )
  )
    return 'Set this type with Text from Shade.'
}

const useShade = {
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== 'className') return
        if (!/^[a-z]/.test(node.parent.name.name ?? '')) return
        const value = node.value
        const text =
          value?.type === 'JSXExpressionContainer'
            ? value.expression.value
            : value?.value
        if (typeof text !== 'string') return
        const message = advice(text.split(/\s+/).filter(Boolean))
        if (message) context.report({ node, message })
      },
    }
  },
}

export default {
  meta: { name: 'shade' },
  rules: { 'use-shade': useShade },
}
