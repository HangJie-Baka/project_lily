import "./Companion.css";

function Companion({ reply }) {
    return (
        <div className="companion-container">

            <div className="companion-reply">
                {reply || "Hello~!"}
            </div>

            <div className="companion-avatar">
                <img
                    src="/chibi_avatar.png"
                    alt="Cute Avatar"
                />
            </div>

        </div>
    );
}

export default Companion;