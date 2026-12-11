import "../sidebar.css"
import UserSwitcher from "./UserSwitcher";

function Sidebar({
    chats, 
    currentChatId,
    setCurrentChatId,
    createNewChat,
    handleDeleteChat,
    identity,
    onSwitchUser,
    onAddUser
}) {
    // // Toggle Dark Mode
    // const toggleButton = document.getElementById("DarkMode");
    // toggleButton.addEventListener('click', () => {
    //     document.body.classList.toggle('dark')
    // });

    return (
        <div className="sidebar">
            <div className="option">
                {/* <button id='DarkMode'>Dark Mode</button> */}
                <button onClick={createNewChat} className="newChatBtn">
                    New Chat
                </button>
            </div>
            <div className="chat-list">
                {chats.map((chat) => (
                    <div
                        key={chat._id}
                        className={`chat-item ${
                            currentChatId === chat._id ? "active" : ""
                        }`}
                    >
                        <span 
                            onClick={() => setCurrentChatId(chat._id)}
                            className="chatTitle" 
                        >
                            {chat.title}
                        </span>

                        <button
                            className="deleteChatBtn"
                            onClick={(e) => {
                                e.stopPropagation();

                                const confirmed = window.confirm(
                                    `Delete "${chat.title}"\n\nThis action cannot be undone.`
                                );

                                if (confirmed) {
                                    handleDeleteChat(chat._id);
                                }
                            }}
                        >
                            Delete
                        </button>
                    </div>
                ))}

            </div>
            
            <UserSwitcher
                activeUserId={identity.activeUserId}
                users={identity.users}
                onSwitch={onSwitchUser}
                onAdd={onAddUser}
            />
        </div>
    );
}

export default Sidebar;