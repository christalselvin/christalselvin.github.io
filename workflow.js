const flows = [
  {
    name: "Microservices",
    steps: [
      [
        "Build services",
        "Jenkins prepares Java, Go, Python and Node.js in separate directories.",
      ],
      [
        "Package images",
        "Each service has its own Dockerfile. Compose builds the four images together.",
      ],
      [
        "Start the stack",
        "Compose starts the services and RabbitMQ on a shared network.",
      ],
      [
        "Verify delivery",
        "CI checks three HTTP endpoints and waits for the payment consumer to start.",
      ],
    ],
  },
  {
    name: "WebSocket chat",
    steps: [
      [
        "Open chat",
        "The browser loads the chat interface from the Nginx container.",
      ],
      [
        "Upgrade HTTP",
        "Nginx forwards the WebSocket upgrade headers on the /ws route.",
      ],
      [
        "Route to FastAPI",
        "Docker DNS resolves backend to the application container on port 8000.",
      ],
      [
        "Broadcast",
        "The backend sends a message to connected clients. The branch test exercises two clients in memory.",
      ],
    ],
  },
  {
    name: "Linux monitor",
    steps: [
      [
        "Sample Linux",
        "Python reads CPU counters twice and measures memory and root disk usage.",
      ],
      [
        "Probe HTTP",
        "An optional request checks whether the endpoint returns a successful response.",
      ],
      [
        "Evaluate limits",
        "Each resource percentage is compared with the configured threshold.",
      ],
      [
        "Report issues",
        "A JSON report and exit code feed the next job. Telegram notifications require explicit opt-in.",
      ],
    ],
  },
  {
    name: "Ansible",
    steps: [
      [
        "Select a VM",
        "The inventory points to an isolated Ubuntu machine. CI uses a placeholder and checks syntax only.",
      ],
      [
        "Apply the role",
        "Ansible installs Nginx and curl, then copies the endpoint configuration and systemd units.",
      ],
      [
        "Validate Nginx",
        "The role checks the configuration before applying service changes.",
      ],
      [
        "Probe locally",
        "A systemd timer checks the loopback health endpoint every minute on the configured VM.",
      ],
    ],
  },
  {
    name: "Kubernetes",
    steps: [
      [
        "Build image",
        "Docker packages a Flask service and its Python dependencies.",
      ],
      [
        "Load into kind",
        "The local image is copied into a disposable Kubernetes cluster.",
      ],
      [
        "Roll out pods",
        "The Deployment starts two replicas. The Service selects their shared app label.",
      ],
      [
        "Verify response",
        "CI waits for the rollout, forwards the Service port and checks the returned text.",
      ],
    ],
  },
  {
    name: "Monitoring",
    steps: [
      [
        "Export metrics",
        "Node Exporter exposes resource counters on port 9100.",
      ],
      [
        "Scrape targets",
        "Prometheus collects samples every 15 seconds using the Compose service name.",
      ],
      [
        "Check freshness",
        "CI queries the up metric to verify that the exporter responds to scrapes.",
      ],
      [
        "Visualize",
        "Connect Grafana to Prometheus and query CPU usage. CI separately checks Grafana health.",
      ],
    ],
  },
  {
    name: "Jenkins",
    steps: [
      [
        "Check out code",
        "Jenkins selects the revision configured for the pipeline job.",
      ],
      [
        "Build image",
        "Docker builds the Flask image with a tag based on the build number.",
      ],
      [
        "Test the route",
        "A Flask test client checks the status and response body inside the image.",
      ],
      [
        "Run locally",
        "The demo binds to localhost. GitHub Actions tests the container separately from Jenkins.",
      ],
    ],
  },
  {
    name: "Terraform",
    steps: [
      [
        "Read inputs",
        "The lab defines an EC2 example and the instance type variable.",
      ],
      [
        "Check format",
        "Terraform checks that the configuration follows standard formatting.",
      ],
      [
        "Initialize",
        "The workflow installs the provider with the backend disabled.",
      ],
      [
        "Validate only",
        "Terraform validates the configuration. This workflow creates no cloud resources.",
      ],
    ],
  },
];
const one = (s) => document.querySelector(s);
const all = (s) => Array.from(document.querySelectorAll(s));
const names = all(".project h3 a").map((el) =>
  el.firstChild.textContent.trim(),
);
const projects = all(".project");
const picker = one("#pick");
const steps = all(".stage");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const play = one("#play");
let selected = 4,
  stage = 0,
  timer;
function stop() {
  clearInterval(timer);
  timer = null;
  play.textContent = stage === 3 ? "Replay" : "Play";
  document.body.classList.remove("running");
}
function tick(n) {
  stage = n;
  steps.forEach((el, i) => {
    el.setAttribute("aria-current", String(i === n));
    el.classList.toggle("past", i < n);
  });
  one("#step").textContent = "0" + (n + 1) + " / 04";
  one("#explain").textContent = flows[selected].steps[n][1];
  if (n === 3) stop();
}
function run() {
  if (timer) return stop();
  if (stage === 3) tick(0);
  document.body.classList.add("running");
  play.textContent = "Pause";
  timer = setInterval(() => tick(stage + 1), 4800);
}
function select(i, animate) {
  stop();
  selected = i;
  picker.value = String(i);
  one("#current").textContent = names[i];
  const link = projects[i].querySelector("a").href;
  one("#source").href = link;
  one("#checks").href =
    link +
    "/actions/workflows/checks.yml" +
    (i === 1 ? "?query=branch%3Adocs%2Fwebsocket-portfolio-walkthrough" : "");
  one("#checks").textContent = i === 1 ? "PR checks" : "GitHub checks";
  steps.forEach(
    (el, j) => (el.querySelector("strong").textContent = flows[i].steps[j][0]),
  );
  tick(0);
  if (animate && !motion.matches) run();
}
function showFlow(i) {
  select(i, true);
  history.replaceState(null, "", "#workflow");
  one("#workflow").focus({ preventScroll: true });
  one("#workflow").scrollIntoView();
}
projects.forEach((el, i) => {
  picker.add(new Option(flows[i].name, i));
  el.querySelector("button").addEventListener("click", () => showFlow(i));
});
steps.forEach(
  (el, i) =>
    (el.onclick = () => {
      stop();
      tick(i);
      stop();
    }),
);
picker.onchange = () => select(Number(picker.value), true);
play.onclick = run;
one("#next").onclick = () => {
  stop();
  tick((stage + 1) % 4);
  stop();
};
motion.onchange = stop;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
one("#demo").onclick = (e) => {
  e.preventDefault();
  showFlow(4);
};
select(4, false);
one("#workflow").hidden = false;
document.body.classList.add("ready");
if (location.hash === "#workflow") one("#workflow").scrollIntoView();
