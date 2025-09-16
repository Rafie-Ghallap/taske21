const socket = io();

socket.on("private-message", (data) => {
  if (data.message !== "") {
    addMessage(data.message, "received");
  }
});

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const chatList = document.querySelector(".chat-list");


searchBtn.addEventListener("click", () => {
  const searchUsername = searchInput.value.trim();
  if (!searchUsername) return;

  fetch("http://127.0.0.1:3000/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ searchUsername }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.username) {
        
        const exists = Array.from(chatList.children).some((item) =>
          item.textContent.includes(data.username)
        );
        if (exists) {
          alert("user already exists");
          return;
        }
        fetch("http://127.0.0.1:3000/add-Friend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: localStorage.getItem("username"),
            friend: data.username,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
           
            if (data.message === "Friend added successfully") {
              alert("Friend added successfully");
            }else {
              alert(data.message);
            }
          })
          .catch((err) => {
            alert( err.message);
          })
        const chatItem = document.createElement("a");
        chatItem.classList.add("chat-item");
        chatItem.textContent = `👤 ${data.username}`;
        chatItem.href = "#";

        chatItem.addEventListener("click", () => {
          document
            .querySelectorAll(".chat-item")
            .forEach((item) => item.classList.remove("active"));
          chatItem.classList.add("active");
          document.querySelector(".chat-header").textContent = data.username;
          localStorage.setItem("toUser", data.username);
          socket.emit("join", { username: localStorage.getItem("username") });
        });

        chatList.appendChild(chatItem);
      } else {
        alert("User not found");
      }
    })
    .catch((err) => {
      console.error("Error searching user:", err.message);
    });
});


fetch("http://127.0.0.1:3000/friendsList")
  .then((res) => res.json())
  .then((data) => {
    const friendsList = data.friendsList;
    chatList.innerHTML = "";

    friendsList.forEach((friend) => {
      const chatItem = document.createElement("a");
      chatItem.classList.add("chat-item");
      chatItem.textContent = `👤 ${friend}`;
      chatItem.href = "#";

      chatItem.addEventListener("click", () => {
        document
          .querySelectorAll(".chat-item")
          .forEach((item) => item.classList.remove("active"));
        chatItem.classList.add("active");
        document.querySelector(".chat-header").textContent = friend;
        localStorage.setItem("toUser", friend);
        socket.emit("join", { username: localStorage.getItem("username") });
      });

      chatList.appendChild(chatItem);
    });
  })
  .catch((err) => {
    console.error("Error loading friends list:", err.message);
  });

const sendBtn = document.querySelector(".chat-input button");
const inputField = document.querySelector(".chat-input input");
const chatMessages = document.querySelector(".chat-messages");

function addMessage(msg, type = "sent") {
  const p = document.createElement("div");
  p.classList.add("message", type);
  p.textContent = msg;
  chatMessages.appendChild(p);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

sendBtn.addEventListener("click", () => {
  const msg = inputField.value.trim();
  const toUser = localStorage.getItem("toUser");

  if (!toUser) {
    alert("choose friend first");
    return;
  }

  if (msg !== "") {
    addMessage(msg, "sent");
    socket.emit("private-message", { to: toUser, message: msg });
    inputField.value = "";
  }
});




document.getElementById("logout").addEventListener("click", (e) => {
  e.preventDefault();

  fetch("http://127.0.0.1:3000/logout")
    .then((res) => res.json())
    .then((data) => {
      console.log(data);
      if (data.message === "Logout successful") {
        window.location.href = "/login";
      } else {
        alert(data.message);
      }
    })
    .catch((err) => alert("Error: " + err.message));
});
