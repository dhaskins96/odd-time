// The 22 meters. First grouping is the default. Tempo is in the counted unit (quarter for /4, eighth for /8).
const G = {
  '4-4': ['2+2'],
  '5-4': ['3+2', '2+3'],
  '6-4': ['3+3', '2+2+2'],
  '7-4': ['2+2+3', '3+2+2', '2+3+2'],
  '8-4': ['3+3+2', '2+2+2+2', '2+3+3'],
  '9-4': ['3+3+3', '2+2+2+3'],
  '10-4': ['3+3+2+2', '2+2+3+3', '3+2+3+2'],
  '11-4': ['3+3+3+2', '2+2+2+2+3', '3+3+2+3'],
  '12-4': ['3+3+3+3', '2+2+2+2+2+2'],
  '13-4': ['3+3+3+2+2', '2+2+3+3+3', '3+2+3+2+3'],
  '14-4': ['3+3+3+3+2', '3+3+2+3+3', '2+2+3+2+2+3'],
  '15-4': ['3+3+3+3+3', '3+3+3+2+2+2', '2+2+2+3+3+3'],
  '5-8': ['3+2', '2+3'],
  '6-8': ['3+3'],
  '7-8': ['2+2+3', '3+2+2', '2+3+2'],
  '9-8': ['3+3+3', '2+2+2+3'],
  '10-8': ['3+3+2+2', '2+2+3+3', '3+2+3+2'],
  '11-8': ['3+3+3+2', '2+2+3+2+2', '3+3+2+3'],
  '12-8': ['3+3+3+3'],
  '13-8': ['3+3+3+2+2', '2+2+3+3+3', '3+3+2+2+3'],
  '14-8': ['3+3+3+3+2', '2+2+3+2+2+3', '3+3+2+3+3'],
  '15-8': ['3+3+3+3+3', '3+3+3+2+2+2', '2+2+2+3+3+3'],
};

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
export const numberWord = n => WORDS[n];

export const groupSizes = g => g.split('+').map(Number);

const cap = s => s[0].toUpperCase() + s.slice(1);
const list = a => a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ', ' + a.at(-1);

export const METERS = Object.entries(G).map(([id, groupings]) => {
  const [num, unit] = id.split('-').map(Number);
  const sizes = groupSizes(groupings[0]).map(numberWord);
  const kind = unit === 8 ? 'eighth notes' : 'beats';
  const felt = sizes.length === 1 ? '' : `, usually felt as ${list(sizes)}`;
  return { id, num, unit, label: `${num}/${unit}`, groupings, tempo: unit === 8 ? 168 : 84, explain: id === '4-4' ? 'Four beats a bar, felt in two halves, with the backbeat on two and four.' : `${cap(numberWord(num))} ${kind} a bar${felt}.` };
});

export const getMeter = id => METERS.find(m => m.id === id);

export const PATH = ['4-4', '6-8', '12-8', '9-8', '5-4', '5-8', '7-8', '7-4', '6-4', '8-4', '10-8', '9-4', '10-4', '11-8', '11-4', '12-4', '13-8', '13-4', '14-8', '14-4', '15-8', '15-4'];
