import "./PageLoading.css";

/** A line that text will replace. */
export function GreyLine({ width, height }: Readonly<{ width: number; height?: number }>) {
  return <span className="grey-line" style={{ width: `${width}%`, height }} />;
}

/** The thin line at the top while a page is on its way. */
export function TopLine() {
  return <div className="top-line" />;
}

/** Grey blocks in the shape of a page. */
export function PageLoading() {
  return (
    <div className="page-loading" role="status" aria-label="Loading">
      <TopLine />
      {[0, 1].map((block) => (
        <div key={block} className="sheet" aria-hidden="true">
          <GreyLine width={56 - block * 7} height={28} />
          <GreyLine width={84 - block * 6} />
          <GreyLine width={40 + block * 5} />
        </div>
      ))}
    </div>
  );
}
