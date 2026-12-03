import React, { useEffect } from 'react'
import socket from "./services/socket";

const App = () => {

  useEffect(() => {

        socket.on("connect", () => {
            console.log("Connected:", socket.id);
        });

        return () => {
            socket.off("connect");
        };

  }, []);

  return (
    <div>
      
    </div>
  )
}

export default App;
