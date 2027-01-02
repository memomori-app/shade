import { expect, test } from 'vitest'
import { fileKindOf } from '@memomori-app/shade/file/utils/file-kind'

test.each([
  ['notes/plan.md', 'markdown'],
  ['board.excalidraw', 'drawing'],
  ['budget.csv', 'table'],
  ['walk.geojson', 'map'],
  ['walk.GPX', 'map'],
  ['invite.ics', 'calendar'],
  ['plan.canvas', 'canvas'],
  ['quiz.html', 'html'],
  ['quiz.HTM', 'html'],
  ['IMG_1.JPG', 'image'],
  ['clip.mp4', 'video'],
  ['talk.mp3', 'audio'],
  ['chair.GLB', 'model'],
  ['bracket.stl', 'model'],
  ['paper.pdf', 'pdf'],
  ['novel.epub', 'ebook'],
  ['main.go', undefined],
  ['Makefile', undefined],
])('%s is of kind %s', (path, kind) => {
  expect(fileKindOf(path)).toBe(kind)
})
