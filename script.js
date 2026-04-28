async function translatePDF(){
  let file = document.getElementById("fileInput").files[0];
  let lang = document.getElementById("language").value;
  let status = document.getElementById("status");

  if(!file){
    status.innerText = "ارفع ملف PDF أولاً";
    return;
  }

  status.innerText = "📄 جاري قراءة الملف...";

  let buffer = await file.arrayBuffer();
  let pdf = await pdfjsLib.getDocument({data: buffer}).promise;

  let text = "";

  for(let i=1;i<=pdf.numPages;i++){
    let page = await pdf.getPage(i);
    let content = await page.getTextContent();
    text += content.items.map(i=>i.str).join(" ") + "\n\n";
  }

  status.innerText = "🌍 جاري الترجمة...";

  let res = await fetch("https://libretranslate.de/translate",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({q:text,source:"auto",target:lang})
  });

  let data = await res.json();

  if(!data.translatedText){
    status.innerText = "❌ فشل بالترجمة";
    return;
  }

  status.innerText = "🧾 جاري إنشاء PDF...";

  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  let lines = doc.splitTextToSize(data.translatedText, 180);
  doc.text(lines, 10, 10);

  let blob = doc.output("blob");
  let url = URL.createObjectURL(blob);

  let download = document.getElementById("download");
  download.href = url;
  download.style.display = "block";

  status.innerText = "✅ تم إنشاء PDF مترجم";
}
