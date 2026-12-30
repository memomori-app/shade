import { describe, expect, test } from 'vitest'
import { parseDelimited } from '@memomori-app/charon/delimited'
import {
  changeText,
  deleteColumns,
  deleteRows,
  insertColumn,
  insertRow,
  moveColumns,
  moveRows,
  setCells,
  type TableEdit,
} from '@memomori-app/shade/file/lib/csv/edits'
import { readRows } from '@memomori-app/shade/file/lib/csv/rows'

const run = (text: string, edit: TableEdit, delimiter: ',' | '\t' = ',') =>
  changeText(text, edit(text, delimiter))

const set = (text: string, row: number, column: number, value: string) =>
  run(text, setCells([{ row, column, value }]))

describe('readRows', () => {
  test('finds the same rows and cells as the parser that draws the table', () => {
    const pieces = ['a', ',', ',', '"', '""', '\n', '\n', '\r\n', ' ', 'b"c']
    let seed = 7
    const random = (below: number) => {
      seed = (seed * 48271) % 2147483647
      return seed % below
    }
    for (let round = 0; round < 5000; round++) {
      const text = Array.from(
        { length: random(14) },
        () => pieces[random(pieces.length)],
      ).join('')
      expect(
        readRows(text, ',').map(({ cells }) => cells.length),
        JSON.stringify(text),
      ).toEqual(parseDelimited(text, ',').map((row) => row.length))
    }
  })
})

describe('setCells', () => {
  test('leaves every other byte alone, including odd quoting and spacing', () => {
    const text = '\ufeffname,"note"\n Ada , "x"\n"Bo",a"b,\n\n"C","1"\n'
    expect(set(text, 3, 1, '2')).toBe(text.replace('"1"', '"2"'))
  })

  test('quotes a value only when the format needs it', () => {
    expect(set('a,b\n1,2', 1, 1, 'x, "y"\nz')).toBe('a,b\n1,"x, ""y""\nz"')
    expect(set('a,b\n1,2', 1, 1, "it's")).toBe("a,b\n1,it's")
    expect(
      run('a\tb', setCells([{ row: 0, column: 1, value: 'x,y' }]), '\t'),
    ).toBe('a\tx,y')
  })

  test('fills a short row up to the cell', () => {
    expect(set('a,b,c\n1\n', 1, 2, 'z')).toBe('a,b,c\n1,,z\n')
  })

  test('an emptied row stays a row instead of turning into a skipped blank line', () => {
    expect(set('a,b\nx\n1,2\n', 1, 0, '')).toBe('a,b\n""\n1,2\n')
    expect(set('a\nx\n', 1, 0, '')).toBe('a\n""\n')
  })

  test('cells past the end add rows, and widen the header', () => {
    const edit = setCells([
      { row: 1, column: 1, value: '1' },
      { row: 1, column: 2, value: '2' },
      { row: 2, column: 1, value: '3' },
    ])
    expect(run('a,b\nx,y\n', edit)).toBe('a,b,\nx,1,2\n,3,\n')
  })

  test('widening a single column keeps its blank rows', () => {
    const text = run('a\n\nb', setCells([{ row: 0, column: 1, value: 'new' }]))
    expect(parseDelimited(text, ',')).toEqual([
      ['a', 'new'],
      ['', ''],
      ['b', ''],
    ])
  })

  test('starts a table in an empty file', () => {
    expect(set('', 0, 0, 'name')).toBe('name')
  })

  test('starts a table where a file holds only blank lines', () => {
    expect(set('\n', 0, 0, 'n')).toBe('n')
    expect(set('\ufeff\n\n', 0, 0, 'n')).toBe('\ufeffn')
  })

  test('closes an unfinished quote before adding rows after it', () => {
    expect(run('a,b\n1,"x', insertRow(2))).toBe('a,b\n1,"x"\n,')
    expect(set('a,b\n1,"x', 2, 0, 'y')).toBe('a,b\n1,"x"\ny,')
  })
})

describe('rows', () => {
  const text = 'a,b\n1,"x\ny"\n2,z\n'

  test('inserts, moves and deletes whole rows, line breaks in cells included', () => {
    expect(run(text, insertRow(1))).toBe('a,b\n,\n1,"x\ny"\n2,z\n')
    expect(run(text, insertRow(3))).toBe('a,b\n1,"x\ny"\n2,z\n,\n')
    expect(run(text, moveRows(1, 1, 1))).toBe('a,b\n2,z\n1,"x\ny"\n')
    expect(run(text, deleteRows([1]))).toBe('a,b\n2,z\n')
    expect(run(text, deleteRows([2]))).toBe('a,b\n1,"x\ny"\n')
    expect(run('a\nb\nc\nd\ne', deleteRows([1, 3, 4]))).toBe('a\nc')
    expect(run('a\nb', deleteRows([0, 1]))).toBe('')
  })

  test('a moved row leaves the rows it does not pass alone', () => {
    const text = 'a,b\n1,\n\n2,\n3,\n4,"x'
    expect(run(text, moveRows(1, 1, 1))).toBe('a,b\n2,\n\n1,\n3,\n4,"x')
    expect(run(text, moveRows(1, 2, 1))).toBe('a,b\n3,\n1,\n\n2,\n4,"x')
    expect(run(text, moveRows(3, 3, -1))).toBe('a,b\n1,\n\n3,\n2,\n4,"x')
    expect(run(text, moveRows(4, 4, -1))).toBe('a,b\n1,\n\n2,\n4,"x"\n3,')
    expect(run(text, moveRows(3, 3, 1))).toBe('a,b\n1,\n\n2,\n4,"x"\n3,')
  })

  test('a new row in a single column shows', () => {
    expect(run('a\nb\n', insertRow(2))).toBe('a\nb\n""\n')
  })
})

describe('columns', () => {
  test('inserts, moves and deletes a column in every row', () => {
    const text = 'a,b,c\n1,"2,2",3\n4\n'
    expect(run(text, insertColumn(1))).toBe('a,,b,c\n1,,"2,2",3\n4\n')
    expect(run(text, insertColumn(3))).toBe('a,b,c,\n1,"2,2",3,\n4\n')
    expect(run(text, moveColumns(1, 1, -1))).toBe('b,a,c\n"2,2",1,3\n,4\n')
    expect(run(text, deleteColumns(0, 0))).toBe('b,c\n"2,2",3\n""\n')
    expect(run(text, deleteColumns(0, 2))).toBe('\n')
  })

  test('deleting down to one column drops the blank lines that would turn into rows', () => {
    const remove = deleteColumns(1, 1)
    expect(run('\ufeff\na,b\n\n1,x\r\n\r\n\n2,y\n\n', remove)).toBe(
      '\ufeffa\n1\r\n2\n\n',
    )
    expect(run('a,b\n\n,x\n', remove)).toBe('a\n""\n')
    expect(run('a,b,c\n\n1,x,2\n', remove)).toBe('a,c\n\n1,2\n')
  })
})
