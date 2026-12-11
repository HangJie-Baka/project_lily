import {useEffect, useRef, useState} from "react";
import "../userswitcher.css";

function UserSwitcher({activeUserId, users, onSwitch, onAdd}) {
    const [open, setOpen] = useState(false);
    const [adding, setAdding] = useState(false);
    const [name, setName] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const boxRef = useRef(null);

    const activeUser = users.find(
        (user) => user.userId === activeUserId
    );

    useEffect(() => {
        if (!open) return;

        const handleClick = (event) => {
            if (!boxRef.current?.contains(event.target)) {
                setOpen(false);
                setAdding(false);
                setError("");
            }
        };

        document.addEventListener("mousedown", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, [open]);

    const handleSelect = async (userId) => {
        if (busy || userId === activeUserId) {
            setOpen(false);
            return;
        }

        setBusy(true);
        setError("");

        try {
            await onSwitch(userId);
            setOpen(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const handleAdd = async (event) => {
        event.preventDefault();

        const trimmed = name.trim();

        if (!trimmed || busy) return;

        setBusy(true);
        setError("");

        try {
            await onAdd(trimmed);
            setName("");
            setAdding(false);
            setOpen(false);
        } catch (error) {
            setError(error.messagge);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="user-switcher" ref={boxRef}>
            {open && (
                <div className="user-menu">
                    <div className="user-menu-label">
                        Who's using Lily?
                    </div>

                    {users.map((user) => (
                        <button
                            key={user.userId}
                            type="button"
                            className={`user-option ${
                                user.userId === activeUserId ? "active" : ""
                            }`}
                            onClick={() => handleSelect(user.userId)}
                            disabled={busy}
                        >
                            <span className="user-avatar small">
                                {user.displayName.charAt(0).toUpperCase()}
                            </span>
                            <span className="user-option-name">
                                {user.displayName}
                            </span>
                            {user.userId === activeUserId && (
                                <span className="user-check">✓</span>
                            )}
                        </button>
                    ))}

                    {adding ? (
                        <form className="user-add-form" onSubmit={handleAdd}>
                            <input
                                autoFocus
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Name"
                                maxLength={30}
                            />
                            <button
                                type="submit"
                                disabled={busy || !name.trim()}
                            >
                                Add
                            </button>
                        </form>
                    ) : (
                        <button
                            type="button"
                            className="user-add-toggle"
                            onClick={() => {
                                setAdding(true);
                                setError("");
                            }}
                        >
                            + Add someone
                        </button>
                    )}

                    {error && <div className="user-error">{error}</div>}
                </div>
            )}

            <button
                type="button"
                className="user-trigger"
                onClick={() => {
                    setOpen((prev) => !prev);
                    setError("");
                }}
                aria-haspopup="menu"
                aria-expanded={open}
                title="Switch user"
            >
                <span className="user-avatar">
                    {activeUser
                        ? activeUser.displayName.charAt(0).toUpperCase()
                        : "?"}
                </span>
                <span className="user-meta">
                    <span className="user-name">
                        {activeUser?.displayName || "No user"}
                    </span>
                    <span className="user-hint">Switch user</span>
                </span>
                <span className={`user-chevron ${open ? "open" : ""}`}>
                    ⌄
                </span>
            </button>
        </div>
    );
}