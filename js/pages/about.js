q("#words").innerHTML = FILM.parts.map((p) => `<p>${p.words}</p>`).join("");
q("#read").addEventListener("click", (e) => { const words = q("#words"), open = words.hidden; words.hidden = !open; e.target.setAttribute("aria-expanded", open); e.target.textContent = open ? "Hide the words" : "Read the words instead"; });
