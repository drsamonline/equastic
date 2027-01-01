/* Equastic strings — English, Hindi and Gujarati, one table.
 * Every label the interface shows comes from here, so a missing word shows as
 * its English key rather than as an empty button.
 *
 * PolyForm Noncommercial 1.0.0. (c) 2026 Dr Sohil Momin.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.EquasticStrings = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var TABLE = {
    en: {
      play: "Play", stop: "Stop",
      exportWav: "Export WAV", exportMidi: "Export MIDI", stems: "Stems",
      savePatch: "Save patch", loadPatch: "Load patch", printSheet: "Print sheet",
      mathsKeys: "∑ maths keys", beginner: "Beginner", earTraining: "Ear training",
      language: "Language",
      tempo: "Tempo · BPM", octaves: "Octaves", clipValue: "Clip value at",
      chordEvery: "Chord every", swing: "Swing", master: "Master",
      rootNote: "Root note", scale: "Scale",
      equations: "Equations", tapOne: "tap one to load it into the selected track",
      map: "Map", contour: "Contour", voice: "Voice", mode: "Mode",
      harmony: "Harmony", sections: "Sections", auto: "Auto",
      from: "From", to: "To", steps: "Steps", gain: "Gain", pan: "Pan",
      saveScene: "+ save scene",
      whichEquation: "Which equation did you hear?",
      playAgain: "▶ play again",
      right: "of", rightWord: "right",
      humanise: "Humanise", bed: "Bed", filter: "Filter", cutoff: "Cutoff", prob: "Prob"
    },
    hi: {
      play: "चलाएँ", stop: "रोकें",
      exportWav: "WAV निर्यात", exportMidi: "MIDI निर्यात", stems: "स्टेम्स",
      savePatch: "पैच सहेजें", loadPatch: "पैच खोलें", printSheet: "शीट छापें",
      mathsKeys: "∑ गणित कुंजियाँ", beginner: "शुरुआती", earTraining: "कान की ट्रेनिंग",
      language: "भाषा",
      tempo: "गति · BPM", octaves: "ऑक्टेव", clipValue: "मान की सीमा",
      chordEvery: "हर N स्टेप पर कॉर्ड", swing: "स्विंग", master: "मास्टर",
      rootNote: "मूल स्वर", scale: "स्केल",
      equations: "समीकरण", tapOne: "चुनें और चयनित ट्रैक में लोड करें",
      map: "मैप", contour: "कॉन्टूर", voice: "आवाज़", mode: "मोड",
      harmony: "हार्मनी", sections: "खंड", auto: "ऑटो",
      from: "से", to: "तक", steps: "स्टेप", gain: "गेन", pan: "पैन",
      saveScene: "+ दृश्य सहेजें",
      whichEquation: "आपने कौन-सा समीकरण सुना?",
      playAgain: "▶ फिर चलाएँ",
      right: "में से", rightWord: "सही",
      humanise: "ह्यूमनाइज़", bed: "बैकग्राउंड", filter: "फ़िल्टर", cutoff: "कटऑफ़", prob: "संभावना"
    },
    gu: {
      play: "ચલાવો", stop: "અટકાવો",
      exportWav: "WAV નિકાસ", exportMidi: "MIDI નિકાસ", stems: "સ્ટેમ્સ",
      savePatch: "પેચ સાચવો", loadPatch: "પેચ ખોલો", printSheet: "શીટ છાપો",
      mathsKeys: "∑ ગણિત કી", beginner: "શરૂઆત", earTraining: "કાનની તાલીમ",
      language: "ભાષા",
      tempo: "ગતિ · BPM", octaves: "ઓક્ટેવ", clipValue: "મૂલ્યની મર્યાદા",
      chordEvery: "દર N સ્ટેપે કોર્ડ", swing: "સ્વિંગ", master: "માસ્ટર",
      rootNote: "મૂળ સૂર", scale: "સ્કેલ",
      equations: "સમીકરણો", tapOne: "પસંદ કરો અને પસંદ કરેલા ટ્રેકમાં લાવો",
      map: "મેપ", contour: "કોન્ટૂર", voice: "અવાજ", mode: "મોડ",
      harmony: "હાર્મની", sections: "વિભાગ", auto: "ઓટો",
      from: "થી", to: "સુધી", steps: "સ્ટેપ", gain: "ગેઇન", pan: "પેન",
      saveScene: "+ દ્રશ્ય સાચવો",
      whichEquation: "તમે કયું સમીકરણ સાંભળ્યું?",
      playAgain: "▶ ફરી ચલાવો",
      right: "માંથી", rightWord: "સાચા",
      humanise: "હ્યુમનાઇઝ", bed: "બેકગ્રાઉન્ડ", filter: "ફિલ્ટર", cutoff: "કટઓફ", prob: "સંભાવના"
    }
  };

  var lang = "en";

  function t(key) {
    var row = TABLE[lang] || TABLE.en;
    if (row && row[key] != null) return row[key];
    return TABLE.en[key] != null ? TABLE.en[key] : key;
  }

  function setLang(next) {
    if (TABLE[next]) lang = next;
    return lang;
  }

  function current() { return lang; }

  return {
    t: t, setLang: setLang, current: current,
    langs: ["en", "hi", "gu"], names: { en: "English", hi: "हिन्दी", gu: "ગુજરાતી" },
    table: TABLE
  };
}));
