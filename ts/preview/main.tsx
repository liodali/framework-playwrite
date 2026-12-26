import { createRoot } from "react-dom/client";
import L07 from "../lessons/07-components-props/exercise";
import L08 from "../lessons/08-state-events/exercise";
import L09 from "../lessons/09-effects/exercise";
import L10 from "../lessons/10-state-lifting/exercise";
import L11 from "../lessons/11-state-context-reducer/exercise";
import L12 from "../lessons/12-state-zustand/exercise";
import L13 from "../lessons/13-state-redux/exercise";
import L14 from "../lessons/14-server-state-query/exercise";

const pages = {
  "07-components-props": L07,
  "08-state-events": L08,
  "09-effects": L09,
  "10-state-lifting": L10,
  "11-state-context-reducer": L11,
  "12-state-zustand": L12,
  "13-state-redux": L13,
  "14-server-state-query": L14,
};

function Preview() {
  const name = location.hash.slice(1);
  const Page = pages[name as keyof typeof pages];
  return (
    <>
      <nav>{Object.keys(pages).map((p) => <a key={p} href={`#${p}`}>{p}</a>)}</nav>
      <hr />
      {Page ? <Page /> : <p>Pick a lesson.</p>}
    </>
  );
}

const root = createRoot(document.getElementById("root")!);
const show = () => root.render(<Preview />);
window.addEventListener("hashchange", show);
show();
