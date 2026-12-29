import { toCsv } from './csv';

interface Person {
  name: string;
  units: number;
}

const columns = [
  { key: 'name', header: 'Name', value: ({ name }: Person) => name },
  { key: 'units', header: 'Units', value: ({ units }: Person) => String(units) },
];

const cellOf = (name: string) => toCsv([columns[0]], [{ name, units: 0 }]).split('"Name"\r\n')[1];

describe('toCsv', () => {
  it('starts with a byte order mark and the headers, one line per row', () => {
    const rows = [
      { name: 'Ana Peña', units: 3 },
      { name: 'Ben', units: 1.5 },
    ];

    expect(toCsv(columns, rows)).toBe('\uFEFF"Name","Units"\r\n"Ana Peña","3"\r\n"Ben","1.5"\r\n');
  });

  it('keeps commas, quotes and line breaks inside their cell', () => {
    expect(cellOf('Cruz, "Ana"\nJr.')).toBe('"Cruz, ""Ana""\nJr."\r\n');
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\t=1', '\r=1', '\n=1'])(
    'turns %j into plain text',
    (name) => {
      expect(cellOf(name)).toBe(`"'${name}"\r\n`);
    },
  );

  it('leaves those characters alone elsewhere', () => {
    expect(cellOf('a=b+c-d@e')).toBe('"a=b+c-d@e"\r\n');
  });
});
