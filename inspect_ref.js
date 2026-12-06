const fs = require('fs');

function inspectSlide(num) {
  const file = `d:/презентация/inspect/ppt_slides_slide${num}.xml`;
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  const textMatches = content.match(/<a:t>([^<]+)<\/a:t>/g) || [];
  const texts = textMatches.map(t => t.replace(/<\/?a:t>/g, ''));
  console.log(`=== Slide ${num} text ===\n`, texts.slice(0, 15).join(' | '));
}

for (let i = 1; i <= 5; i++) {
  inspectSlide(i);
}
