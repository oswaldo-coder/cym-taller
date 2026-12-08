import { createRoot } from "react-dom/client";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

import("./App")
  .then(({ default: App }) => root.render(<App />))
  .catch((e) =>
    root.render(<pre style={{ color: "red", padding: 20, whiteSpace: "pre-wrap" }}>{String(e)}</pre>)
  );