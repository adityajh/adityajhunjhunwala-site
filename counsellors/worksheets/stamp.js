// Stamps a counsellor's name, firm and Aditya's permission line onto a worksheet PDF.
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
  function fit(font, text, size, maxW, min) {
    while (size > min && font.widthOfTextAtSize(text, size) > maxW) size -= 0.25;
    return size;
  }
  async function stampWorksheet(lib, fk, pdfBytes, layout, who, fonts) {
    var doc = await lib.PDFDocument.load(pdfBytes);
    doc.registerFontkit(fk);
    var semi = await doc.embedFont(fonts.semi, { subset: false });
    var reg = await doc.embedFont(fonts.reg, { subset: false });
    var navy = lib.rgb(26 / 255, 26 / 255, 46 / 255), grey = lib.rgb(0.42, 0.40, 0.36);
    var pages = doc.getPages();
    function line(box, text, font, size, color) {
      var s = fit(font, text, size, box.w - 2, 6);
      pages[box.page].drawText(text, { x: box.x, y: PH - box.top - box.h + 2.2, size: s, font: font, color: color });
    }
    line(layout.name, who.name, semi, 9.5, navy);
    if (who.firm) line(layout.firm, who.firm, reg, 8, navy);
    var perm = 'Licensed to ' + who.name + (who.firm ? ', ' + who.firm : '') +
      ', by Aditya Jhunjhunwala. You may print, copy and use this worksheet with your students and families, free of charge. Please keep this credit.';
    layout.perm.forEach(function (b) {
      var size = 6.6, lines = wrap(reg, perm, size, b.w);
      if (lines.length > 2) { size = 6; lines = wrap(reg, perm, size, b.w); }
      lines.slice(0, 2).forEach(function (t, i) {
        pages[b.page].drawText(t, { x: b.x, y: PH - b.top - 7 - i * (size + 1.6), size: size, font: reg, color: grey });
      });
    });
    doc.setTitle(doc.getTitle() || 'Career Clarity Toolkit');
    doc.setAuthor('Aditya Jhunjhunwala');
    doc.setSubject('Licensed to ' + who.name + (who.firm ? ', ' + who.firm : ''));
    return await doc.save();
  }
  if (typeof module !== 'undefined') module.exports = stampWorksheet; else root.stampWorksheet = stampWorksheet;
})(this);
