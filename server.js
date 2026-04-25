import http from "http";
import { Server } from "socket.io";

import express from "express";

let app = express();

app.set("view engine", "ejs");
app.set("views", "./front");

app.get("/", (req, res, next) => {
  res.render("index");
});

let server = http.createServer(app);
const io = new Server(server, { cors: "*" });

let users = new Map();
io.on("connection", (socket) => {
  //   users.push();
  users.set(socket.id, { id: socket.id, date: new Date() });
  console.log(users.size, socket.id, users);

  socket.on("register", (data) => {
    console.log(data, "--data", socket.id);
    let userdata = users.get(socket.id);
    // console.log(userdata);

    users.set(socket.id, { name: data, ...userdata });
    let onlineUsers = [...users.values()];
    onlineUsers = onlineUsers.filter((user) => user.name);
    socket.broadcast.emit("users", onlineUsers);
    socket.emit("users", onlineUsers);
  });

  socket.on("disconnect", () => {
    console.log("A user has disconnected", socket.id, new Date());
    users.delete(socket.id);
  });
  socket.on("message", (message) => {
    console.log(message);
    socket.broadcast.emit("send-message", {
      message: message,
      username: users.get(socket.id).name,
    });
    socket.emit("send-message", {
      message: message,
      username: users.get(socket.id).name,
    });
  });
});

server.listen(3300, () => {
  console.log("Server is running on 3300");
});
// 10.10.3.114:3300
// app.listen(3000);
