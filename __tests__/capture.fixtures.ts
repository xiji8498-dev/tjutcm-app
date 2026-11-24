/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DomUtils as D, parseDocument } from 'htmlparser2';
import type { Semester } from '@/types/edu';
import { TEST_ACCOUNT } from './jiaowu.fixtures';

export const TERM: Semester = { id: 'fixture-2026-autumn', name: '合成学期甲', startDate: null, endDate: null, weekCount: null, current: true };
export const OTHER_TERM: Semester = { id: 'fixture-2025-spring', name: '合成学期乙', startDate: null, endDate: null, weekCount: null, current: false };
export const capture = (name: string) => readFileSync(join(__dirname, 'fixtures/jiaowu', name), 'utf8');

export function replaceCaptureText(html: string, from: string, to: string): string {
  const doc = parseDocument(html);
  for (const node of D.findAll(() => true, doc.children)) {
    for (const child of node.children) if (child.type === 'text') child.data = child.data.replace(from, to);
  }
  return D.getOuterHTML(doc);
}

/** 仅将录制中已丢失的查询元数据替换为合成值，不恢复隐藏值或猜学校 ID。 */
export function academicFixture(name: string, semester = TERM): string {
  const doc = parseDocument(capture(`${name}.html`));
  for (const el of D.getElementsByTagName('select', doc.children, true)) {
    let html: string | undefined;
    if (['xnxq01id', 'xnxqid', 'kksj'].includes(el.attribs.name)) {
      html = [TERM, OTHER_TERM].map((value) => `<option value="${value.id}" ${value.id === semester.id ? 'selected' : ''}>${value.name}</option>`).join('');
    } else if (el.attribs.name === 'zc') html = '<option value="">(全部)</option><option value="1">第1周</option>';
    else if (['xqlb', 'kcxz'].includes(el.attribs.name)) html = '<option value="">---请选择---</option><option value="fixture-category">合成类别</option>';
    else if (el.attribs.name === 'xsfs') html = '<option value="fixture-all">显示全部成绩</option>';
    if (html !== undefined) { el.children = parseDocument(html).children; for (const child of el.children) child.parent = el; }
  }
  for (const el of D.getElementsByTagName('input', doc.children, true)) {
    if (['cj0701id', 'demo', 'xqlbmc', 'kcmc'].includes(el.attribs.name)) el.attribs.value = '';
  }
  if (name === 'grades') {
    const grid = D.getElementById('dataList', doc.children, true)!;
    for (const row of D.getElementsByTagName('tr', grid.children, true).slice(1)) {
      const cells = D.getElementsByTagName('td', row.children, false);
      cells[1].children = parseDocument(semester.name).children;
    }
  }
  if (name === 'home') D.getElementById('Top1_divLoginName', doc.children, true)!.children = parseDocument(`演示同学(${TEST_ACCOUNT})`).children;
  return D.getOuterHTML(doc);
}
