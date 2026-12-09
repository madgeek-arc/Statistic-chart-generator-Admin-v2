import { FilterOperatorsPipe, FilterType, toFieldType } from './filter-operators.pipe';
import { FieldType } from '../field-type';

describe('FilterOperatorsPipe', () => {
  const ops: FilterType[] = [
    { filterOperator: '=', filterName: 'Equals', filterType: [FieldType.text, FieldType.int, FieldType.float, FieldType.date, FieldType.boolean] },
    { filterOperator: '>', filterName: 'Greater than', filterType: [FieldType.int, FieldType.float, FieldType.date] },
    { filterOperator: 'contains', filterName: 'Contains', filterType: [FieldType.text] },
  ];
  const pipe = new FilterOperatorsPipe();
  const values = (type: string) => pipe.transform(ops, type).map(o => o.value);

  it('maps profile datatypes to field types', () => {
    expect(toFieldType('double')).toBe(FieldType.float);
    expect(toFieldType('number')).toBe(FieldType.float);
    expect(toFieldType('bigint')).toBe(FieldType.int);
    expect(toFieldType('bool')).toBe(FieldType.boolean);
    expect(toFieldType('Int')).toBe(FieldType.int);
    expect(toFieldType('0')).toBeUndefined();
    expect(toFieldType('weird')).toBeUndefined();
  });

  it('gives numeric operators to double, number and bigint fields', () => {
    for (const t of ['double', 'number', 'bigint', 'float', 'int']) {
      expect(values(t)).toEqual(['=', '>']);
    }
  });

  it('gives only equality operators to boolean fields', () => {
    expect(values('boolean')).toEqual(['=']);
  });

  it('keeps text operators for text', () => {
    expect(values('text')).toEqual(['=', 'contains']);
  });

  it('offers all operators for unknown or missing types', () => {
    expect(values('weird').length).toBe(3);
    expect(values('').length).toBe(3);
    expect(pipe.transform(null as any, 'int')).toEqual([]);
  });
});
