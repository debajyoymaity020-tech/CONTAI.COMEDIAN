document.addEventListener("DOMContentLoaded", function () {
  const PUBLIC_KEY = "mNQogwBaOnCDHZ6Ot";
  const SERVICE_ID = "service_efth13u";
  const OWNER_TEMPLATE_ID = "template_w3wkttb";
  const VISITOR_TEMPLATE_ID = "template_9jkzwqg";

  const $ = (id) => document.getElementById(id);
  const form = $("collabForm"), success = $("success"), thanks = $("thanks");
  const nameInput = $("name"), emailInput = $("email"), phoneInput = $("phone");
  const ideaInput = $("idea"), platformField = $("platformField");
  const count = $("count"), ratingText = $("ratingText"), formStatus = $("formStatus");
  const submitBtn = form ? form.querySelector(".btn") : null;

  const required = { form, success, thanks, nameInput, emailInput, phoneInput,
    ideaInput, platformField, count, ratingText, formStatus, submitBtn };
  const missing = Object.keys(required).filter((k) => !required[k]);
  if (missing.length) {
    console.error("Missing elements:", missing.join(", "));
    return;
  }
  if (typeof emailjs === "undefined") {
    formStatus.textContent = "Email service could not load. Please refresh.";
    submitBtn.disabled = true;
    return;
  }
  emailjs.init({ publicKey: PUBLIC_KEY });

  function showError(field, msg) {
    field.classList.add("invalid");
    const e = field.querySelector(".error");
    if (e) e.textContent = msg;
  }
  function clearField(field) {
    if (!field) return;
    field.classList.remove("invalid");
    const e = field.querySelector(".error");
    if (e) e.textContent = "";
  }
  function clearErrors() {
    form.querySelectorAll(".field").forEach(clearField);
    formStatus.textContent = "";
  }

  form.querySelectorAll("input, textarea").forEach((i) =>
    i.addEventListener("input", () => clearField(i.closest(".field")))
  );
  form.querySelectorAll('input[name="platform"]').forEach((i) =>
    i.addEventListener("change", () => clearField(platformField))
  );

  ideaInput.addEventListener("input", () => {
    const v = ideaInput.value.trim();
    const n = v ? v.split(/\s+/).length : 0;
    count.textContent = n + " / 500 words";
    count.classList.toggle("over", n > 500);
  });

  const labels = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Excellent" };
  form.querySelectorAll('input[name="rating"]').forEach((i) =>
    i.addEventListener("change", () => (ratingText.textContent = labels[i.value]))
  );

  function validate() {
    clearErrors();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const idea = ideaInput.value.trim();

    if (!name) { showError(nameInput.closest(".field"), "Please enter your name."); nameInput.focus(); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError(emailInput.closest(".field"), "Please enter a valid email address."); emailInput.focus(); return false; }
    if (!/^[6-9]\d{9}$/.test(phone)) { showError(phoneInput.closest(".field"), "Please enter a valid 10-digit Indian mobile number."); phoneInput.focus(); return false; }
    if (!form.querySelector('input[name="platform"]:checked')) { showError(platformField, "Please select at least one platform."); return false; }
    if (idea && idea.split(/\s+/).length > 500) { showError(ideaInput.closest(".field"), "Maximum 500 words are allowed."); return false; }
    return true;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submitBtn.disabled || !validate()) return;

    const platforms = Array.from(form.querySelectorAll('input[name="platform"]:checked'))
      .map((i) => i.value).join(", ");
    const ratingEl = form.querySelector('input[name="rating"]:checked');

    const params = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      to_email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      platform: platforms,
      idea: ideaInput.value.trim() || "Not Provided",
      rating: ratingEl ? ratingEl.value : "Not Provided",
    };

    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    formStatus.textContent = "Please wait, submitting your request...";

    try {
      const [visitor, owner] = await Promise.allSettled([
        emailjs.send(SERVICE_ID, VISITOR_TEMPLATE_ID, params),
        emailjs.send(SERVICE_ID, OWNER_TEMPLATE_ID, params),
      ]);
      console.log("Visitor:", visitor, "Owner:", owner);

      if (visitor.status === "fulfilled" && owner.status === "fulfilled") {
        form.hidden = true;
        success.hidden = false;
        form.reset();
        count.textContent = "0 / 500 words";
        count.classList.remove("over");
        ratingText.textContent = "";
      } else if (owner.status === "fulfilled") {
        formStatus.textContent = "Your request reached us, but the confirmation email failed.";
      } else {
        console.error("Owner error:", owner.reason);
        formStatus.textContent = "Something went wrong. Please try again.";
      }
    } catch (err) {
      console.error(err);
      formStatus.textContent = "Something went wrong. Please try again.";
    } finally {
      if (!form.hidden) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });

  console.log("Contai Comedian Collaboration System Ready!");
});

//cc ani
let word="ontai Comedian";
let type=true;
let i=0;
const ani=setInterval(function(){
    if(type==true){
        i++;
    }
    else{
        i--;
    }
    const con=document.getElementById('con');
    con.innerHTML="C"+word.slice(0,i)+" |";
    if(word.length==i){
        type=false;
    }
    if(i==0){
        type=true;
    }
},300)