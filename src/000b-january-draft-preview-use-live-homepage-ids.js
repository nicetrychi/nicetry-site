/* Nice Try (Dec 2026): PREVIEW HELPER for the hidden January draft (/home-1-2) only.
   Copying the homepage gave every section and block a new ID, so the homepage styling and scripts
   (which point at the live homepage's IDs) skipped the draft. This gives the copied sections and blocks
   the live IDs as well, so the draft previews with the full current look.
   Skips the new hero and the rebuilt "Small shop" teaser (they have their own styles in 102).
   Delete this file at go-live, after the new sections are on the real homepage. */
(function () {
  if (location.pathname.replace(/\/+$/, '') !== '/home-1-2') return;
  var MAP = [["6b255fe3149d825cfa8382f0","6a2b14db35046d6b4eb7ad61",[["68a4c7a65b618c081517","84abbab0f1e0b36aaf52"],["f241223344115da30ae7","yui_3_17_2_1_1781705030567_14893"],["3d4a738244994f41feb3","31963db3bf0092eb62be"],["c853293e86edea84d49c","4e035cc5cdb3b4eb08a8"],["01cc5a509de57256cd67","15346d03627b7c53c13d"],["c97256ba8917935e0561","yui_3_17_2_1_1788374566482_9758"],["a96bf4a6e89a31bb6e3c","f79be732f58f456a8f01"],["9579422e845a2d36fab0","a301c2d9ac5cbd11df48"],["da9adeee61dfedbb0038","7ece7e484fd754bbec6a"],["430827a994fc9f966689","8cab046b9422efdcccdf"],["d8d0ea37977ff7ef1f91","dee7e471c4f90bf7f963"],["9bd7bb4eb371095f5f28","924a2011b70c9bf8db21"],["3a50727a05b3e4f26f2a","33d792f9521d466edd4b"]]],["6b255fe3149d825cfa8382f4","6b1f4fc73489bb6c50cdfcbf",[["f29f50562a855ecc5500","352dbb64100b414112d6"],["e42e69e367cb85e943a3","4f724f61fa6af70affb4"],["b940f84accc0ed4f02b1","b6c7d46d11bfa9f49d7f"],["4439627ba0c31287d367","6f69c02c318844bc5d86"],["78ce2a762d8178c755d2","5cc17581e837f4001bc1"],["03c34d5fe05ab5bc7658","e1b0724f8bade5ed16d0"],["cd0e95ecebea175f01d6","5331c2822d619a29321a"]]],["6b255fe3149d825cfa8382f8","6a31e8363a1b0f25d1c22687",[["198bc943ba9953222fa2","yui_3_17_2_1_1781720410703_9259"],["f8714ebc7312fd9d4775","042e9e25096a8fd540eb"],["9cf0e26c74938b53b7f3","69bb1b639ef32c256c22"],["1c12d3a484155258bafe","32dfa8f217386d26d6c6"],["ccabd6db10b439b6bb8b","8d5e43ad004c73dd511b"],["06fdbaca99c3285be31e","ba94da823e967e694b3e"],["22eedc2e99be3a16fbc9","8cedb5d6ae835292c879"],["f60a907b3a2544b8cae1","77e2806bb5c9995f4004"],["a96bfe5e60433f0f8c2d","41fc3124b956eaa502d5"],["1588e66f64fc4e58ad53","3ed06ecc668b9e6275f0"]]],["6b255fe3149d825cfa838300","6ab2f2ddb59c901e34f1d1ee",[["fc9fe6aab1b071353d3a","6c4da82e95fb7e0f2b94"],["a1eb6026cde498588796","a4ce06a729f9eac9d6a0"],["267378ded2c2fee17634","9f74c632d7484254d92c"],["424106e9e9aa5a3de886","2b4b5504e07621945e52"],["7a3faa50d2ce9dd8c86a","yui_3_17_2_1_1794273570278_10753"],["d2ac2d84ee86ca159e67","950dd4890a94a392f28c"],["92fead9fd9c142475f27","6b4d894e79dcfa5d52bb"],["351e174c7fa54186880b","c51d103eed38446445e2"],["b9c2618636560791ea21","daae4717d6eda889ffe1"],["e4f4052a40116df2740f","c48e1df1a09feb52193a"],["baf7180946045317ac74","68a6f06d94eabf298d5c"]]],["6b255fe3149d825cfa838304","6b11be41f055aa29821934d2",[["560984a0723eb396800f","yui_3_17_2_1_1796324896647_11784"],["a9690693a4dc480e3162","yui_3_17_2_1_1796324896647_10271"],["e39c4dd26e1877285583","89a401a491693b408b03"],["dd2e2cd7e330abb3b4ec","yui_3_17_2_1_1796324896647_10541"]]],["6b255fe3149d825cfa83830c","6a8cc1e372676961a942a90b",[["838548bff26c0999d01d","yui_3_17_2_1_1787608959946_2868"],["b020554afb1d51e088d9","badb9f2e736d31be2db4"],["cc1b804eb22396662bdc","5c89d711357a05ffb678"]]]];
  document.body.classList.add('homepage');
  MAP.forEach(function (m) {
    var s = document.querySelector('section[data-section-id="' + m[0] + '"]');
    if (!s) return;
    s.setAttribute('data-nt-draft-id', m[0]);
    s.setAttribute('data-section-id', m[1]);
    m[2].forEach(function (p) {
      var b = s.querySelector('.fe-block-' + p[0]);
      if (b) b.classList.add('fe-block-' + p[1]);
    });
  });
})();
