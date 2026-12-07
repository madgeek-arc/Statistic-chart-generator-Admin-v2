import { Pipe, PipeTransform } from '@angular/core';
import { FieldType } from '../field-type';
import { Option } from "../../shared/input.component";

export interface FilterType {
  filterOperator: string;
  filterName: string;
  filterType: FieldType[];
}

// Profile datatypes that are not FieldType members, mapped to the FieldType whose operators apply.
// Without this, fields typed double/number/bigint/boolean got an empty operator list.
const DATATYPE_ALIASES: Record<string, FieldType> = {
  double: FieldType.float,
  number: FieldType.float,
  bigint: FieldType.int,
  bool: FieldType.boolean,
};

export function toFieldType(datatype: string): FieldType | undefined {
  const key = datatype?.trim().toLowerCase();
  if (!key) return undefined;
  const type = DATATYPE_ALIASES[key] ?? FieldType[key as keyof typeof FieldType];
  return typeof type === 'number' ? type : undefined;
}

@Pipe({ name: 'filterOperators' })
export class FilterOperatorsPipe implements PipeTransform {

	transform(items: FilterType[], filter: string): Option[] {
		if (!items) return [];

		if (!filter) {
			return items.map(item => this.mapFilterToOption(item));
		}

		const type = toFieldType(filter);
		// unknown datatype: offer every operator rather than none
		if (type === undefined) {
			return items.map(item => this.mapFilterToOption(item));
		}

		return items.filter(item => item.filterType?.includes(type)).map(item => this.mapFilterToOption(item));
	}

  mapFilterToOption(filter: FilterType): Option {
    return {
      value: filter.filterOperator,    // used for selection
      label: filter.filterName,        // user-facing label
    };
  }
}
