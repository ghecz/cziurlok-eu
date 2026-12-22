// Die Punktlandschaft wird nur bei Größen- oder Farbänderungen neu gezeichnet.
// Die Lichtimpulse bewegen sich auf einer separaten, transparenten Ebene.
(() => {
  const sky = document.querySelector(".sky");
  const mesh = sky.querySelector("canvas");
  const layer = mesh.cloneNode();
  mesh.after(layer);
  const motion = document.querySelector("#motion");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  let visible = true;
  let frame, last = 0, paths, width, height, ink;

  function prepare(canvas) {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    return ctx;
  }

  function draw() {
    width = sky.clientWidth;
    height = sky.clientHeight;
    const ctx = prepare(mesh);
    prepare(layer);
    const dark = document.body.classList.contains("dark");
    const small = width < 650;
    ink = dark ? "#18f6ff" : "#00788c";
    const tau = Math.PI * 2;
    const ridge = (x,z) => height * (
      (small ? .9 : .85) - x * (small ? .28 : .46) + .49*z
      + (small ? .05 : .105)*Math.sin(tau*(2.15*x + .45*z)) + (small ? .035 : .07)*Math.sin(tau*(3.7*x - .5*z))
      + (small ? .03 : .06)*Math.cos(tau*(1.4*x + z))
    );
    ctx.fillStyle = ink;
    for (let i=1; i<160; i++) {
      ctx.globalAlpha = .15 + (i%7)*.07;
      ctx.fillRect(width*((i*1.618)%1), height*((i*i*.3123)%1)*.65, 1.2, 1.2);
    }
    const columns = Math.ceil(width/5);
    for (let j=0; j<55; j++) {
      const z = j/54;
      ctx.beginPath();
      for (let i=0; i<=columns; i++) {
        const x = i/columns;
        const y = ridge(x,z);
        ctx.lineTo(x*width,y);
        ctx.globalAlpha = (.18 + .62*x)*(1-.55*z);
        const size = 1.15 + z;
        ctx.fillRect(x*width,y,size,size);
      }
      ctx.globalAlpha = j%9 === 0 ? .4 : .085;
      ctx.strokeStyle = ink;
      ctx.lineWidth = j === 0 ? 1.6 : .65;
      ctx.stroke();
    }

    const nodes = (small ? [.32,.55,.72,.92] : [.28,.43,.58,.7,.83,.94])
      .map((x,i) => [width*x, ridge(x,i%2 ? .14 : 0)]);
    paths = [];
    for (let i=1; i<nodes.length; i++) {
      const [x,y] = nodes[i-1];
      const [u,v] = nodes[i];
      const peak = Math.min(y,v) - height*(i%2 ? .28 : .16);
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.quadraticCurveTo((x+u)/2,peak,u,v);
      ctx.globalAlpha = .8;
      ctx.lineWidth = 1;
      ctx.stroke();
      paths.push(t => [x+(u-x)*t, y*(1-t)**2 + 2*(1-t)*t*peak + v*t*t]);
    }
    ctx.globalAlpha = 1;
    for (const [x,y] of nodes) {
      ctx.shadowColor = ink;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x,y,4,0,tau);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(x-2,y-2,4,4);
      ctx.fillStyle = ink;
    }
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now-last < 40) return;
    last = now;
    const ctx = layer.getContext("2d");
    ctx.clearRect(0,0,width,height);
    ctx.shadowColor = ink;
    ctx.shadowBlur = 8;
    ctx.fillStyle = document.body.classList.contains("dark") ? "#fff" : ink;
    paths.forEach((point,i) => {
      for (let k=0; k<10; k++) {
        const t = ((now/4100+i*.6)%1.3)-k*.006;
        if (t<0 || t>1) continue;
        const [x,y] = point(t);
        ctx.globalAlpha = 1-k/10;
        ctx.beginPath();
        ctx.arc(x,y,2.4-k*.14,0,Math.PI*2);
        ctx.fill();
      }
    });
    const snow = sky.dataset.weather?.includes("Schnee");
    if (snow || /regen|schauer|Gewitter/i.test(sky.dataset.weather)) {
      ctx.globalAlpha = .42;
      ctx.shadowBlur = 0;
      for (let i=0; i<36; i++) {
        const y = (now*(snow ? .025 : .21)+i*i*31)%height;
        ctx.fillRect((width+i*133-y*.13)%width,y,snow ? 2 : 1,snow ? 2 : 8);
      }
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    layer.hidden = paused;
    motion.replaceChildren(siteIcon(paused ? "play" : "pause"));
    motion.setAttribute("aria-label", paused ? "Animation starten" : "Animation anhalten");
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  motion.onclick = () => { paused = !paused; sync(); };
  reduced.onchange = () => { paused = reduced.matches; sync(); };
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(sky);
  new ResizeObserver(draw).observe(sky);
  document.querySelector("#theme-toggle").addEventListener("click", draw);
  draw();
  sync();
})();
