import { MARK_BODY, MARK_DOT, MARK_HOLES, MARK_VIEWBOX } from "./preloader-paths";
import PreloaderRunner from "./PreloaderRunner";
import "./preloader.css";

// Runs before the first paint (first thing in <body>). It turns the preloader on
// for the first page load of a browser session, unless the visitor prefers reduced
// motion. If the app's JavaScript never starts, it takes the preloader away again
// so the page can't stay covered.
const INIT = `(function(){try{
var d=document.documentElement,k="ud-preloader";
if(sessionStorage.getItem(k)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem(k,"1");
d.classList.add("pl-on","pl-lock");
setTimeout(function(){if(!d.hasAttribute("data-pl-run"))d.classList.remove("pl-on","pl-lock")},8000);
}catch(e){}})();`;

export default function Preloader() {
  const fill = MARK_BODY + MARK_HOLES.join("");

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INIT }} />
      <div className="preloader" id="preloader" role="status" aria-live="polite">
        <span className="sr-only" id="pl-status">
          Loading Undefined Department
        </span>
        <div className="pl-curtain pl-curtain--back" />
        <div className="pl-curtain pl-curtain--front">
          <div className="pl-stage">
            <div className="pl-art pl-logo">
              <svg className="pl-lines" viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
                <g className="pl-strokes">
                  <path className="pl-stroke" data-part="body" pathLength={1} d={MARK_BODY} />
                  {MARK_HOLES.map((d) => (
                    <path key={d.slice(0, 24)} className="pl-stroke" data-part="hole" pathLength={1} d={d} />
                  ))}
                  <path className="pl-stroke" data-part="dot" pathLength={1} d={MARK_DOT} />
                </g>
              </svg>
              <svg className="pl-fill" viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
                <path d={fill} fill="#fff" fillRule="evenodd" clipRule="evenodd" />
                <g className="pl-dot-fill">
                  <path d={MARK_DOT} fill="#fff" />
                </g>
              </svg>
            </div>
            <div className="pl-meta" aria-hidden="true">
              <span>Undefined Department</span>
              <span className="pl-bar">
                <i />
              </span>
              <span className="pl-count">000</span>
            </div>
          </div>
        </div>
      </div>
      <PreloaderRunner />
    </>
  );
}
