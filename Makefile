.PHONY: smoke closed open
smoke:
	k6 run test/k6/smoke.js
closed:
	k6 run test/k6/closed-model.js
open:
	k6 run test/k6/open-model.js
