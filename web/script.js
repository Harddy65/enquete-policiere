document.getElementById('detectiveForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const suspect = document.getElementById('suspect').value;
  const crime = document.getElementById('crime').value;

  fetch(`http://localhost:8000/verdict?suspect=${encodeURIComponent(suspect)}&crime=${encodeURIComponent(crime)}`)
    .then(response => {
      if (!response.ok) throw new Error("Réponse invalide du serveur");
      return response.json();
    })
    .then(data => {
      const icon = document.getElementById('icon');
      const text = document.getElementById('text');
      const bar = document.getElementById('bar');
      const detailsTitle = document.getElementById('details-title');
      const detailsList = document.getElementById('details-list');

      // Verdict
      if (data.verdict.includes("coupable")) {
        icon.textContent = "❌";
        text.textContent = data.verdict;
        text.style.color = 'red';
        detailsTitle.textContent = "🔎 Preuves trouvées :";
      } else {
        icon.textContent = "✅";
        text.textContent = data.verdict;
        text.style.color = 'green';
        detailsTitle.textContent = "🛡️ Alibis trouvés :";
      }

      // Score
      if (data.score !== undefined) {
        bar.style.width = data.score + "%";
        bar.textContent = data.score + "%";
      } else {
        bar.style.width = "0%";
        bar.textContent = "0%";
      }

      // Preuves / Alibis
      detailsList.innerHTML = "";
      const liste = data.verdict.includes("coupable") ? data.preuves : data.alibis;

      if (liste && liste.length > 0) {
        liste.forEach(item => {
          const li = document.createElement("li");
          li.textContent = item;
          detailsList.appendChild(li);
        });
      } else {
        const li = document.createElement("li");
        li.textContent = data.verdict.includes("coupable")
          ? "Aucune preuve trouvée."
          : "Aucun alibi disponible.";
        detailsList.appendChild(li);
      }
    })
    .catch(err => {
      const icon = document.getElementById('icon');
      const text = document.getElementById('text');
      const bar = document.getElementById('bar');
      const detailsTitle = document.getElementById('details-title');
      const detailsList = document.getElementById('details-list');

      icon.textContent = "⚠️";
      text.textContent = "Erreur de connexion au serveur.";
      text.style.color = 'orange';

      bar.style.width = "0%";
      bar.textContent = "0%";

      detailsTitle.textContent = "Détails indisponibles";
      detailsList.innerHTML = "";

      console.error(err);
    });
});
