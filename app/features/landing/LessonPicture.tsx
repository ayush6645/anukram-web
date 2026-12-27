import "./LessonPicture.css";

const CUSTOMERS = ["Meera", "Arjun", "Farhan", "Divya"];
const ORDERS: [customer: number, thing: string][] = [
  [1, "Notebook"],
  [2, "Headphones"],
  [1, "Backpack"],
  [4, "Desk lamp"]
];

const ROW = 50;

interface RowProps {
  x: number;
  y: number;
  width: number;
  customer: number;
  words: string;
  faded?: boolean;
}

function Row({ x, y, width, customer, words, faded = false }: Readonly<RowProps>) {
  return (
    <>
      <rect x={x} y={y} width={width} height="46" fill={faded ? "var(--rule)" : "var(--sheet)"} />
      <text x={x + 16} y={y + 32}>
        {customer}
      </text>
      <text x={x + 50} y={y + 32}>
        {words}
      </text>
    </>
  );
}

/** A lesson on the front page: customers joined to their orders, with two notes beside it. */
export function LessonPicture() {
  return (
    <div className="lesson-picture">
      <svg viewBox="60 20 840 380" aria-hidden="true">
        <path d="M400 158C480 158 480 108 560 108M400 158C480 158 480 208 560 208M400 208C480 208 480 158 560 158M400 308C480 308 480 258 560 258" />
        <text className="table" x="110" y="116">
          customers
        </text>
        {CUSTOMERS.map((name, at) => {
          const hasOrder = ORDERS.some(([customer]) => customer === at + 1);
          return (
            <Row key={name} x={110} y={133 + at * ROW} width={290} customer={at + 1} words={name} faded={!hasOrder} />
          );
        })}
        <text className="table" x="560" y="66">
          orders
        </text>
        {ORDERS.map(([customer, thing], at) => (
          <Row key={thing} x={560} y={83 + at * ROW} width={300} customer={customer} words={thing} />
        ))}
      </svg>
      <div>
        <p>
          <b>02:14</b>Both tables share the customer number.
        </p>
        <p>
          <b>06:40</b>Farhan has no orders, so an inner join leaves him out.
        </p>
      </div>
    </div>
  );
}
