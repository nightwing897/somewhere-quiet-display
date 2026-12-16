import { BridgethingClient, type ConnectionState } from '@bridgething/client';
import { useEffect, useMemo, useState } from 'react';
import { daemonUrl } from './daemon';

const particles = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37 + 13) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  duration: `${12 + (i % 9) * 3}s`,
  delay: `${-(i % 12) * 2}s`,
  size: `${2 + (i % 3)}px`,
}));

export default function App() {
  const client = useMemo(
    () => new BridgethingClient({ url: daemonUrl() }),
    []
  );

  const [conn, setConn] = useState<ConnectionState>(
    client.connectionState
  );

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const offConn = client.on(event => {
      if (
        event.type === 'open' ||
        event.type === 'close' ||
        event.type === 'connecting'
      ) {
        setConn(client.connectionState);
      }
    });

    return () => offConn();
  }, [client]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const date = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });

  return (
    <main className="ambient-screen">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .ambient-screen {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          background:
            radial-gradient(
              ellipse at 50% 45%,
              #171a20 0%,
              #0b0d11 55%,
              #050608 100%
            );
          color: #f2f3f5;
          font-family: Inter, Arial, sans-serif;
        }

        .clock-content {
          position: relative;
          z-index: 2;
          text-align: center;
        }

        .clock-time {
          font-size: clamp(76px, 17vw, 150px);
          font-weight: 300;
          letter-spacing: -0.075em;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          text-shadow: 0 0 45px rgba(255,255,255,0.08);
        }

        .clock-date {
          margin-top: 22px;
          font-size: 15px;
          font-weight: 400;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: #858b97;
        }

        .particle {
          position: absolute;
          border-radius: 50%;
          background: rgba(210,220,240,0.55);
          box-shadow: 0 0 12px rgba(180,200,255,0.25);
          animation: drift linear infinite;
          pointer-events: none;
        }

        @keyframes drift {
          0% {
            transform: translate3d(0, 30px, 0);
            opacity: 0;
          }
          20% {
            opacity: 0.55;
          }
          80% {
            opacity: 0.35;
          }
          100% {
            transform: translate3d(35px, -110px, 0);
            opacity: 0;
          }
        }

        .connection {
          position: absolute;
          right: 20px;
          bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #656b76;
          font-family: monospace;
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .connection-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #626873;
        }

        .connection-dot.connected {
          background: #91bba5;
          box-shadow: 0 0 8px rgba(145,187,165,0.5);
        }
      `}</style>

      {/* Floating particles */}

      {particles.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* Clock */}

      <section className="clock-content">

        <div className="clock-time">
          {time}
        </div>

        <div className="clock-date">
          {date}
        </div>

      </section>

      {/* Connection status */}

      <div className="connection">
        <span
          className={`connection-dot ${
            conn === 'open' ? 'connected' : ''
          }`}
        />

        {conn === 'open' ? 'Connected' : conn}
      </div>

    </main>
  );
}