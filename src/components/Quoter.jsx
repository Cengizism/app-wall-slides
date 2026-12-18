function Quoter({ quote }) {
  const Liner = (block) => {
    if (typeof block === "object") {
      return block.map((line, index) => {
        return (
          <span key={index}>
            <i>{line}</i>
            <br />
          </span>
        );
      });
    }

    return (
      <span>
        <i>{block}</i>
        <br />
      </span>
    );
  };

  return (
    <blockquote>
      {Liner(quote.block)}
      {quote.type !== "motivation" && <cite>{quote.cite}</cite>}
    </blockquote>
  );
}

export default Quoter;
