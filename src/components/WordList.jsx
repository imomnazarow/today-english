import { speak } from "../lib/storage";

export default function WordList({ groups }) {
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
            {g.lesson.words.map((w) => (
              <li key={w.en}>
                <span className="en">{w.en}</span>
                <button
                  className="icon"
                  onClick={() => speak(w.en)}
                  title="Eşitiş"
                >
                  🔊
                </button>
                <div className="muted">{w.uz}</div>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  );
}
