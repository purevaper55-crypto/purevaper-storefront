import { Svg } from "./Svg";
export const Qty = ({ q, name, onChange, zero }: { q: number; name: string; onChange: (by: number) => void; zero?: boolean }) => (
  <div className={"qty" + (zero && !q ? " z" : "")}><button type="button" onClick={() => onChange(-1)} aria-label={`One fewer ${name}`}><Svg n="minus" /></button><output>{q}</output><button type="button" onClick={() => onChange(1)} aria-label={`Add one ${name}`}><Svg n="plus" /></button></div>
);
