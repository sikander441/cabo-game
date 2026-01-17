import { useState } from 'react';

function Lobby({ onJoin }) {
    const [name, setName] = useState('');
    const [room, setRoom] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name && room) {
            onJoin(room, name);
        }
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            gap: '20px'
        }}>
            <h1>Cabo Online</h1>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Room Code"
                    value={room}
                    onChange={e => setRoom(e.target.value)}
                />
                <button type="submit" style={{ background: 'var(--highlight)', color: 'white' }}>
                    Join Game
                </button>
            </form>
        </div>
    );
}

export default Lobby;
