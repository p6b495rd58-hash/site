// --- 🏎️ NEON RACER (SERBEST SÜRÜŞ & TAM KONTROL) ---
function playCar() {
    overlay.style.display = "flex";
    overlayContent.innerHTML = `<h3>ZORLUK SEÇİN</h3>
        <button class="back-btn" onclick="startCar(7)">KOLAY</button>
        <button class="back-btn" onclick="startCar(12)">ZOR</button>`;
}

window.startCar = (speedInit) => {
    overlay.style.display = "none";
    
    let carX = 180; // Arabanın yatay konumu
    let carY = 400; 
    let carWidth = 40;
    let carHeight = 70;
    let moveLeft = false;
    let moveRight = false;
    let obstacles = [];
    let frame = 0;
    let currentSpeed = speedInit;

    // Klavye kontrolleri (Basılı tutma desteği)
    document.onkeydown = (e) => {
        if(e.key === "ArrowLeft") moveLeft = true;
        if(e.key === "ArrowRight") moveRight = true;
    };
    document.onkeyup = (e) => {
        if(e.key === "ArrowLeft") moveLeft = false;
        if(e.key === "ArrowRight") moveRight = false;
    };

    gameLoop = setInterval(() => {
        frame++;
        if(frame % 500 === 0) currentSpeed += 0.5;

        // Hareket Mantığı (Hızı 5 birim olarak ayarladım, çok seri kayar)
        if(moveLeft && carX > 0) carX -= 6;
        if(moveRight && carX < (canvas.width - carWidth)) carX += 6;

        // Arka Plan Çizimi
        ctx.fillStyle = "#080808"; ctx.fillRect(0,0,canvas.width,canvas.height);
        
        // Yol Çizgileri
        ctx.strokeStyle = "rgba(255,255,255,0.1)"; 
        ctx.setLineDash([40, 20]); 
        ctx.lineDashOffset = -frame * currentSpeed;
        for(let x=canvas.width/3; x < canvas.width; x += canvas.width/3){ 
            ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); 
        }
        
        // --- OYUNCU ARABASI ÇİZİMİ ---
        function drawRacer(x, y, color, isPlayer) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(x, y, carWidth, carHeight, 10); // Gövde
            ctx.fill();
            // Cam
            ctx.fillStyle = "#111";
            ctx.fillRect(x + 5, y + 15, carWidth - 10, 20);
            // Neon Farlar
            ctx.fillStyle = isPlayer ? "#00fbff" : "#ff0044";
            ctx.shadowBlur = 15; ctx.shadowColor = ctx.fillStyle;
            ctx.fillRect(x + 5, y + 2, 8, 4); 
            ctx.fillRect(x + carWidth - 13, y + 2, 8, 4);
            ctx.shadowBlur = 0;
        }

        drawRacer(carX, carY, "#00d2ff", true);

        // Engel Üretimi
        if(frame % 40 === 0) {
            // Rastgele x konumu (0 ile canvas genişliği - araba genişliği arası)
            let randomX = Math.random() * (canvas.width - carWidth);
            obstacles.push({
                x: randomX, 
                y: -100, 
                color: "hsl("+Math.random()*360+",70%,50%)"
            });
        }

        // Engelleri Hareket Ettir ve Çiz
        obstacles.forEach((o, i) => {
            o.y += currentSpeed;
            drawRacer(o.x, o.y, o.color, false);

            // ÇARPIŞMA KONTROLÜ (Kutu Çarpışması - Hitbox)
            if (
                carX < o.x + carWidth - 5 &&
                carX + carWidth > o.x + 5 &&
                carY < o.y + carHeight - 5 &&
                carY + carHeight > o.y + 5
            ) {
                gameOver();
            }

            // Skor ve Temizlik
            if(o.y > canvas.height) { 
                score++; 
                scoreEl.innerText = score; 
                obstacles.splice(i,1); 
            }
        });
    }, 1000/60);
};