let currentsong = new Audio()
let allsongs = []
let stat = document.querySelector(".stat")

function secondsToMinutes(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

function nextsong() {
    let allstatus = document.querySelectorAll(".status")
    let index = allsongs.findIndex(song => song.url == currentsong.src)
    if (index < allsongs.length - 1) {
        allstatus.forEach(icon => {
            icon.src = "img/play.svg"
        })
        currentsong.src = allsongs[index + 1].url
        currentsong.play()
        document.querySelector(".songname").innerHTML = ` <p>${allsongs[index + 1].name}</p>`
        allstatus[index + 1].src = "img/pause.svg"
        stat.src = "img/pause.svg"
    }
}

async function getplaylist() {
    let albums = await fetch("./songs/")
    let response = await albums.text()
    let div = document.createElement("div")
    div.innerHTML = response
    let urls = div.getElementsByTagName("a")
    Array.from(urls).forEach(async (element) => {
        if (element.href.includes("songs")) {
            let b = await fetch(`${element.href}info.json`);
            let c = await b.json()
            let card = document.createElement("div")
            card.innerHTML = ` <div class="card">
                <img src="${element.href}cover.jpg" alt="cover">
                <h5>${c.title}</h5>
                <p>${c.description}</p>
                </div>`
            document.querySelector(".cards").insertAdjacentElement("beforeend", card)
            card.addEventListener("click", async () => {
                allsongs = []
                let musicContainer = document.querySelector(".musiccards");
                musicContainer.innerHTML = "";
                let a = await fetch(element.href)
                let b = await a.text()
                let div = document.createElement("div")
                div.innerHTML = b
                let songurls = div.getElementsByTagName("a")
                if (window.innerWidth <= 900) {
                    document.querySelector(".left").classList.add("show")
                }
                for (const songs of songurls) {
                    if (songs.href.endsWith(".mp3")) {
                        allsongs.push({
                            name: songs.textContent,
                            url: songs.href
                        });
                        let musiccard = document.createElement("div")
                        musiccard.innerHTML = `   <div class="musiccard">
                            <img src="img/music.svg" alt="cover">
                            <h4>${songs.textContent}</h4>
                            <h5>Play now</h5>
                            <img class="status" src="img/play.svg" alt="play">
                        </div>`
                        document.querySelector(".musiccards").insertAdjacentElement("beforeend", musiccard)
                        musiccard.addEventListener("click", () => {
                            let allstatus = document.querySelectorAll(".status")
                            let status = musiccard.querySelector(".status")
                            if (currentsong.src !== songs.href) {
                                currentsong.src = songs.href;
                                currentsong.play();
                                stat.src = "img/pause.svg"
                                allstatus.forEach(icon => {
                                    icon.src = "img/play.svg"
                                })
                                status.src = "img/pause.svg"
                            } else {
                                if (currentsong.paused) {
                                    currentsong.play();
                                    status.src = "img/pause.svg"
                                    stat.src = "img/pause.svg"
                                } else {
                                    currentsong.pause();
                                    status.src = "img/play.svg"
                                    stat.src = "img/play.svg"
                                }
                            }
                            document.querySelector(".songname").innerHTML = ` <p>${songs.textContent}</p>`
                            document.querySelector(".songplay").style.visibility = "visible"
                        })
                    }
                }
                let index = allsongs.findIndex(song => song.url === currentsong.src)
                if (index !== -1 && !currentsong.paused) {
                    document.querySelectorAll(".status")[index].src = "img/pause.svg";
                }
            })
        }
    });
}
currentsong.addEventListener("timeupdate", () => {
    duration.textContent = `${secondsToMinutes(currentsong.currentTime)}/${secondsToMinutes(currentsong.duration)}`
    let seekbar = document.querySelector(".circle")
    seekbar.style.left = (currentsong.currentTime / currentsong.duration) * 100 + "%";
})
document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    let seekbar = document.querySelector(".circle")
    seekbar.style.left = percent + "%"
    currentsong.currentTime = (percent / 100) * currentsong.duration
})
stat.addEventListener("click", () => {
    let status = document.querySelectorAll(".status")
    let index = allsongs.findIndex(song => song.url == currentsong.src)
    if (currentsong.paused) {
        currentsong.play();
        stat.src = "img/pause.svg"
        status[index].src = "img/pause.svg"
    }
    else {
        currentsong.pause();
        stat.src = "img/play.svg"
        status[index].src = "img/play.svg"
    }
})
document.querySelector(".prev").addEventListener("click", () => {
    let allstatus = document.querySelectorAll(".status")
    let index = allsongs.findIndex(song => song.url == currentsong.src)
    if (index > 0) {
        allstatus.forEach(icon => {
            icon.src = "img/play.svg"
        })
        currentsong.src = allsongs[index - 1].url
        currentsong.play()
        document.querySelector(".songname").innerHTML = ` <p>${allsongs[index - 1].name}</p>`
        allstatus[index - 1].src = "img/pause.svg"
        stat.src = "img/pause.svg"
    }
})
document.querySelector(".next").addEventListener("click", nextsong)
volume.addEventListener("input", (e) => {
    currentsong.volume = e.target.value / 100
    if (currentsong.volume == 0) {
        volicon.src = "img/mute.svg"
    }
    else if (currentsong.volume < 0.5) {
        volicon.src = "img/midvol.svg"
    }
    else {
        volicon.src = "img/highvol.svg"
    }
})
currentsong.addEventListener("ended", nextsong)
hamburger.addEventListener("click", () => {
    document.querySelector(".left").classList.add("show")
})
closebt.addEventListener("click", () => {
    document.querySelector(".left").classList.remove("show")
})
getplaylist()