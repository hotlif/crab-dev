import { describe, expect, it } from '@crab-dev/wake/test';
import { localeMessages } from '../locale.js';

const english = localeMessages['en-US'];
const chinese = localeMessages['zh-CN'];

describe('accessible count labels', () => {
    it('uses the English character unit for the count or its stated limit', () => {
        expect(english.fields.characterCount(0)).toBe('0 characters');
        expect(english.fields.characterCount(1)).toBe('1 character');
        expect(english.fields.characterCount(2)).toBe('2 characters');
        expect(english.fields.characterCount(0, 1)).toBe('0 / 1 character');
        expect(english.fields.characterCount(1, 10)).toBe('1 / 10 characters');
        expect(chinese.fields.characterCount(1)).toBe('1 字符');
        expect(chinese.fields.characterCount(1, 10)).toBe('1 / 10 字符');
    });

    it('announces a single row and formats larger page sizes in the active locale', () => {
        expect(english.pagination.pageSizeLabel(1)).toBe('1 row per page');
        expect(english.pagination.pageSizeLabel(1250)).toBe('1,250 rows per page');
        expect(chinese.pagination.pageSizeLabel(1250)).toBe('1,250 条/页');
    });

    it('announces how many avatars are hidden, including a single avatar', () => {
        expect(english.avatar.more(1)).toBe('1 more avatar');
        expect(english.avatar.more(2)).toBe('2 more avatars');
        expect(chinese.avatar.more(2)).toBe('另外 2 个头像');
    });
});

describe('dynamic accessible names', () => {
    it('keeps the field name or falls back to a complete required-field message', () => {
        expect(english.form.required()).toBe('This field is required');
        expect(english.form.required('City')).toBe('Please enter City');
        expect(chinese.form.required('')).toBe('此项为必填项');
        expect(chinese.form.required('城市')).toBe('请输入城市');
    });

    it('preserves signed exponents and the mantissa representation', () => {
        expect(english.fields.scientificValue('2.50', -11)).toBe('2.50 times 10 to the power of -11');
        expect(chinese.fields.scientificValue('2.50', '+11')).toBe('2.50 乘以 10 的 +11 次方');
    });

    it('distinguishes the resize handle from the column actions for the same business label', () => {
        expect(english.table.resizeColumn('营收 Q1')).toBe('Resize 营收 Q1 column');
        expect(english.tablePro.columnActions('营收 Q1')).toBe('营收 Q1 column actions');
        expect(chinese.table.resizeColumn('营收 Q1')).toBe('调整 营收 Q1 列宽');
        expect(chinese.tablePro.columnActions('营收 Q1')).toBe('营收 Q1 列操作');
    });
});
