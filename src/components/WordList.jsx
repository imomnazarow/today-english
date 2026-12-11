import { FiCheckCircle, FiXCircle, FiVolume2 } from "react-icons/fi";
import { speak } from "../lib/storage";
import { wordKey } from "../lib/progress";

export default function WordList({ groups, progress }) {
  return (
    <div>
      {groups.map((g, gi) => (
        <details
          className="group"
          key={g.lesson.day + g.kind + gi}
          open={g.kind === "new"}
        >
          <summary>
            <span className={`badge ${g.kind}`}>{g.label}</span>
            <b> Kun {g.lesson.day}</b> · {g.lesson.title}{" "}
            <span className="muted">({g.lesson.words.length})</span>
          </summary>
          <ol className="words">
            {g.lesson.words.map((w) => {
              const s = progress[wordKey(g.lesson.day, w.en)]?.s;
              return (
                <li key={w.en}>
                  <span className="en">{w.en}</span>
                  {s === "k" && (
                    <FiCheckCircle className="st ok" title="Bildim" />
                  )}
                  {s === "u" && (
                    <FiXCircle className="st bad" title="Bilmadim" />
                  )}
                  <button
                    className="icon"
                    onClick={() => speak(w.en)}
                    aria-label="Eşitiş"
                  >
                    <FiVolume2 />
                  </button>
                  <div className="muted">{w.uz}</div>
                </li>
              );
            })}
          </ol>
        </details>
      ))}
    </div>
  );
}
