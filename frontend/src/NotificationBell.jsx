import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";
import { formatDateTime } from "./dates";

const POLL_MS = 30000;

export default function NotificationBell() {
  const navigate = useNavigate();
  const [data, setData] = useState({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  const load = useCallback(() => {
    api
      .get("/notifications/")
      .then((r) => setData(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    function onClickOutside(e) {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && data.unread > 0) {
      try {
        await api.post("/notifications/read/");
        setData((d) => ({ ...d, unread: 0 }));
      } catch {
        /* se reintentará en la siguiente consulta */
      }
    }
  }

  function go(item) {
    setOpen(false);
    if (item.link) navigate(item.link);
  }

  return (
    <div className="bell" ref={box}>
      <button
        type="button"
        className="bell-button"
        onClick={toggle}
        aria-label={`Avisos${data.unread ? `, ${data.unread} sin leer` : ""}`}
        aria-expanded={open}
      >
        Avisos
        {data.unread > 0 && <span className="bell-badge">{data.unread}</span>}
      </button>
      {open && (
        <div className="bell-panel" role="region" aria-label="Avisos">
          {data.items.length === 0 ? (
            <p className="bell-empty">No tienes avisos.</p>
          ) : (
            <ul>
              {data.items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`bell-item${n.is_read ? "" : " unread"}`}
                    onClick={() => go(n)}
                  >
                    <span>{n.message}</span>
                    <small>{formatDateTime(n.created_at)}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}