import React, { useState, useEffect } from "react";

const officeBackground =
  "https://static.wikia.nocookie.net/five-nights-at-freddy-s-plus/images/9/9e/Office.png";

const animatronicSprites = {
  "Camera 1":
    "https://static.wikia.nocookie.net/five-nights-at-freddy-s-plus/images/e/e6/Freddy_Cam1.png",
  "Camera 2":
    "https://static.wikia.nocookie.net/five-nights-at-freddy-s-plus/images/5/5a/Freddy_Cam2.png",
  "Camera 3":
    "https://static.wikia.nocookie.net/five-nights-at-freddy-s-plus/images/c/c7/Freddy_Cam3.png",
  Office:
    "https://static.wikia.nocookie.net/five-nights-at-freddy-s-plus/images/9/9c/Freddy_Office.png",
};

const animatronicPath = ["Camera 1", "Camera 2", "Camera 3", "Office"];

const POWER_DRAIN_DOOR = 0.05;
const POWER_DRAIN_CAMERAS = 0.02;
const MAX_POWER = 100;

export default function App() {
  const [power, setPower] = useState(MAX_POWER);
  const [doorLeftClosed, setDoorLeftClosed] = useState(false);
  const [doorRightClosed, setDoorRightClosed] = useState(false);
  const [cameraView, setCameraView] = useState("Office");
  const [animatronicPos, setAnimatronicPos] = useState(0);
  const [isJumpscare, setIsJumpscare] = useState(false);

  useEffect(() => {
    if (isJumpscare) return;

    const interval = setInterval(() => {
      setAnimatronicPos((pos) => {
        if (pos < animatronicPath.length - 1) return pos + 1;

        if (!doorLeftClosed || !doorRightClosed) {
          setIsJumpscare(true);
        }
        return pos;
      });
    }, 8000);

    return () => clearInterval(interval);
  }, [doorLeftClosed, doorRightClosed, isJumpscare]);

  useEffect(() => {
    if (isJumpscare) return;

    const interval = setInterval(() => {
      setPower((currentPower) => {
        let drain = 0;
        if (doorLeftClosed) drain += POWER_DRAIN_DOOR;
        if (doorRightClosed) drain += POWER_DRAIN_DOOR;
        if (cameraView !== "Office") drain += POWER_DRAIN_CAMERAS;

        const nextPower = Math.max(0, currentPower - drain);

        if (nextPower === 0) {
          setIsJumpscare(true);
        }

        return nextPower;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [doorLeftClosed, doorRightClosed, cameraView, isJumpscare]);

  useEffect(() => {
    if (!isJumpscare) return;

    const timeout = setTimeout(() => {
      setIsJumpscare(false);
      setAnimatronicPos(0);
      setPower(MAX_POWER);
      setDoorLeftClosed(false);
      setDoorRightClosed(false);
      setCameraView("Office");
    }, 5000);

    return () => clearTimeout(timeout);
  }, [isJumpscare]);

  const toggleDoorLeft = () => setDoorLeftClosed((prev) => !prev);
  const toggleDoorRight = () => setDoorRightClosed((prev) => !prev);
  const changeCamera = (camera) => setCameraView(camera);

  if (isJumpscare) {
    return (
      <div style={styles.jumpscareContainer}>
        <h1 style={styles.jumpscareText}>JUMPSCARE!</h1>
        <img
          src={animatronicSprites.Office}
          alt="Jumpscare Animatronic"
          style={styles.jumpscareImage}
        />
        <p style={styles.jumpscareSubtext}>Game restarting...</p>
      </div>
    );
  }

  return (
    <main style={styles.appContainer}>
      <header style={styles.header}>
        <h1>FNaF Plus Fan Game</h1>
        <PowerMeter power={power} />
      </header>

      <section style={styles.officeSection}>
        <img
          src={officeBackground}
          alt="Office Background"
          style={styles.officeBackground}
        />

        <DoorButton
          side="left"
          isClosed={doorLeftClosed}
          onToggle={toggleDoorLeft}
        />
        <DoorButton
          side="right"
          isClosed={doorRightClosed}
          onToggle={toggleDoorRight}
        />

        {animatronicPath[animatronicPos] === "Office" && (
          <img
            src={animatronicSprites.Office}
            alt="Animatronic at Office"
            style={styles.animatronicOffice}
            draggable={false}
          />
        )}
      </section>

      <CameraControl
        cameras={animatronicPath}
        activeCamera={cameraView}
        onChangeCamera={changeCamera}
      />

      <CameraView
        camera={cameraView}
        animatronicSprites={animatronicSprites}
        animatronicPosition={animatronicPath[animatronicPos]}
      />
    </main>
  );
}

function PowerMeter({ power }) {
  return (
    <div style={styles.powerMeter}>
      <label htmlFor="power">Power Level:</label>
      <progress
        id="power"
        max={MAX_POWER}
        value={power}
        style={styles.powerProgress}
      />
      <span style={styles.powerText}>{power.toFixed(1)}%</span>
    </div>
  );
}

function DoorButton({ side, isClosed, onToggle }) {
  const positionStyle = side === "left" ? { left: 20 } : { right: 20 };

  return (
    <button
      onClick={onToggle}
      style={{
        ...styles.doorButton,
        ...positionStyle,
        backgroundColor: isClosed ? "#0f0" : "#800",
      }}
      aria-pressed={isClosed}
    >
      {isClosed
        ? `${side.charAt(0).toUpperCase() + side.slice(1)} Door Closed`
        : `${side.charAt(0).toUpperCase() + side.slice(1)} Door Open`}
    </button>
  );
}

function CameraControl({ cameras, activeCamera, onChangeCamera }) {
  return (
    <nav style={styles.cameraControls}>
      {cameras.map((cam) => (
        <button
          key={cam}
          onClick={() => onChangeCamera(cam)}
          style={{
            ...styles.cameraButton,
            backgroundColor: activeCamera === cam ? "#555" : "#222",
          }}
          aria-current={activeCamera === cam}
        >
          {cam}
        </button>
      ))}
    </nav>
  );
}

function CameraView({ camera, animatronicSprites, animatronicPosition }) {
  const isAnimatronicHere = camera === animatronicPosition && camera !== "Office";

  return (
    <section style={styles.cameraView}>
      <h2>{camera} View</h2>
      {isAnimatronicHere ? (
        <img
          src={animatronicSprites[camera]}
          alt={`Animatronic at ${camera}`}
          style={styles.animatronicCamera}
          draggable={false}
        />
      ) : (
        <p style={{ color: "#ccc", marginTop: 20 }}>
          No animatronic detected here.
        </p>
      )}
    </section>
  );
}

const styles = {
  appContainer: {
    fontFamily: "'Courier New', Courier, monospace",
    backgroundColor: "#000",
    color: "#fff",
    minHeight: "100vh",
    padding: 24,
    userSelect: "none",
    textAlign: "center",
  },
  header: {
    marginBottom: 24,
  },
  powerMeter: {
    marginTop: 12,
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
  },
  powerProgress: {
    width: 180,
    height: 20,
    borderRadius: 8,
    overflow: "hidden",
  },
  powerText: {
    minWidth: 50,
    fontWeight: "bold",
  },
  officeSection: {
    position: "relative",
    margin: "auto",
    width: 700,
    height: 400,
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0 0 30px #f00",
    border: "4px solid #fff",
  },
  officeBackground: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },
  doorButton: {
    position: "absolute",
    bottom: 40,
    padding: "12px 22px",
    fontWeight: "bold",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    userSelect: "none",
    minWidth: 140,
  },
  animatronicOffice: {
    position: "absolute",
    bottom: 100,
    left: "50%",
    transform: "translateX(-50%)",
    width: 120,
    height: 150,
    pointerEvents: "none",
    userSelect: "none",
  },
  cameraControls: {
    marginTop: 32,
  },
  cameraButton: {
    margin: "0 10px",
    padding: "10px 20px",
    fontWeight: "bold",
    color: "#fff",
    backgroundColor: "#222",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    userSelect: "none",
    minWidth: 110,
    transition: "background-color 0.3s ease",
  },
  cameraView: {
    marginTop: 24,
    padding: 24,
    backgroundColor: "#111",
    borderRadius: 12,
    border: "3px solid #fff",
    minHeight: 250,
  },
  animatronicCamera: {
    width: 220,
    height: 260,
    borderRadius: 12,
    userSelect: "none",
  },
  jumpscareContainer: {
    backgroundColor: "#000",
    color: "red",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    userSelect: "none",
    padding: 24,
  },
  jumpscareText: {
    fontSize: "5rem",
    marginBottom: 24,
    textShadow: "0 0 10px red",
  },
  jumpscareImage: {
    maxWidth: "80vw",
    border: "5px solid red",
    borderRadius: 24,
    marginBottom: 32,
    userSelect: "none",
  },
  jumpscareSubtext: {
    fontSize: "1.4rem",
  },
};
