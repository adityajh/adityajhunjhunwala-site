// Stamps a counsellor's firm on each page's top line and Aditya's permission line at the foot.
// Works in the browser (globals PDFLib, fontkit) and in Node (require).
(function (root) {
  var PH = 841.89;
  function wrap(font, text, size, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (font.widthOfTextAtSize(t, size) > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function spacedWidth(font, text, size, track) {
    var w = 0; for (var i = 0; i < text.length; i++) w += font.widthOfTextAtSize(text[i], size) + (i < text.length - 1 ? track : 0);
    return w;
  }
  async function stampWorksheet(lib, fk, pdfBytes, layout, who, fonts) {
    var doc = await lib.PDFDocument.load(pdfBytes);
    doc.registerFontkit(fk);
    var xb = await doc.embedFont(fonts.xb, { subset: false });
    var reg = await doc.embedFont(fonts.reg, { subset: false });
    var navy = lib.rgb(26 / 255, 26 / 255, 46 / 255), grey = lib.rgb(0.42, 0.40, 0.36);
    var pages = doc.getPages();
    var firm = (who.firm || who.name).toUpperCase();
    layout.firm.forEach(function (b) {
      var size = 8.5, track = size * 0.14;
      while (size > 6 && spacedWidth(xb, firm, size, track) > b.w) { size -= 0.25; track = size * 0.14; }
      var w = spacedWidth(xb, firm, size, track), x = b.x + b.w - w, y = PH - b.top - b.h * 0.79 - 2;
      for (var i = 0; i < firm.length; i++) {
        pages[b.page].drawText(firm[i], { x: x, y: y, size: size, font: xb, color: navy });
        x += xb.widthOfTextAtSize(firm[i], size) + track;
      }
    });
    var perm = 'Licensed to ' + who.name + (who.firm ? ', ' + who.firm : '') +
      ', by Aditya Jhunjhunwala. You may print, copy and use this worksheet with your students and families, free of charge. Please keep this credit.';
    layout.perm.forEach(function (b) {
      var size = 6.6, lines = wrap(reg, perm, size, b.w);
      if (lines.length > 2) { size = 6; lines = wrap(reg, perm, size, b.w); }
      lines.slice(0, 2).forEach(function (t, i) {
        pages[b.page].drawText(t, { x: b.x, y: PH - b.top - 7 - i * (size + 1.6), size: size, font: reg, color: grey });
      });
    });
    doc.setTitle('Career Clarity Toolkit');
    doc.setAuthor('Aditya Jhunjhunwala');
    doc.setSubject('Licensed to ' + who.name + (who.firm ? ', ' + who.firm : ''));
    return await doc.save();
  }
  if (typeof module !== 'undefined') module.exports = stampWorksheet; else root.stampWorksheet = stampWorksheet;
})(this);
