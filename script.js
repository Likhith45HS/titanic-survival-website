const form = document.querySelector("#predictorForm");
const gaugeFill = document.querySelector("#gaugeFill");
const scoreText = document.querySelector("#scoreText");
const resultTitle = document.querySelector("#resultTitle");
const resultCopy = document.querySelector("#resultCopy");
const reasonList = document.querySelector("#reasonList");

const circumference = 2 * Math.PI * 72;
gaugeFill.style.strokeDasharray = `${circumference}`;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function logistic(value) {
  return 1 / (1 + Math.exp(-value));
}

function fieldValue(id) {
  return document.querySelector(`#${id}`).value;
}

function updatePrediction() {
  const sex = fieldValue("sex");
  const pclass = Number(fieldValue("pclass"));
  const age = Number(fieldValue("age"));
  const fare = Number(fieldValue("fare"));
  const family = Number(fieldValue("family"));
  const embarked = fieldValue("embarked");

  let score = -0.42;
  const reasons = [];

  if (sex === "female") {
    score += 2.1;
    reasons.push("Female passengers had a much higher survival pattern.");
  } else {
    score -= 1.15;
    reasons.push("Male passengers generally faced lower survival odds.");
  }

  if (pclass === 1) {
    score += 0.95;
    reasons.push("First class increases the estimate.");
  } else if (pclass === 2) {
    score += 0.32;
    reasons.push("Second class gives a moderate class advantage.");
  } else {
    score -= 0.72;
    reasons.push("Third class lowers the estimate.");
  }

  if (age < 14) {
    score += 0.55;
    reasons.push("Children receive a positive survival adjustment.");
  } else if (age > 55) {
    score -= 0.35;
    reasons.push("Older age slightly reduces the estimate.");
  }

  if (fare > 80) {
    score += 0.5;
    reasons.push("High fare often tracks with better class/cabin access.");
  } else if (fare < 12) {
    score -= 0.22;
    reasons.push("Very low fare slightly reduces the estimate.");
  }

  if (family >= 1 && family <= 3) {
    score += 0.22;
    reasons.push("A small family group adds support.");
  } else if (family > 4) {
    score -= 0.42;
    reasons.push("Large family groups lower the estimate.");
  }

  if (embarked === "C") {
    score += 0.22;
    reasons.push("Cherbourg adds a small positive adjustment.");
  } else if (embarked === "S") {
    score -= 0.1;
    reasons.push("Southampton adds a small negative adjustment.");
  }

  const probability = clamp(logistic(score), 0.03, 0.97);
  const percent = Math.round(probability * 100);
  const offset = circumference * (1 - probability);

  gaugeFill.style.strokeDashoffset = `${offset}`;
  gaugeFill.style.stroke = percent >= 65 ? "#0b6f75" : percent >= 45 ? "#c9902d" : "#9f2f2f";
  scoreText.textContent = `${percent}%`;

  resultTitle.textContent = percent >= 65 ? "Likely survived" : percent >= 45 ? "Uncertain outcome" : "Lower survival estimate";
  resultCopy.textContent =
    "This estimate is generated in the browser for demonstration. The notebook's trained Logistic Regression model reported 92.86% accuracy on its split.";

  reasonList.innerHTML = reasons.slice(0, 4).map((reason) => `<span>${reason}</span>`).join("");
}

form.addEventListener("input", updatePrediction);
updatePrediction();
