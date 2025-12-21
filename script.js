// DOM Elements
const referenceInput = document.getElementById('referenceString');
const frameCountInput = document.getElementById('frameCount');
const incFrameBtn = document.getElementById('incFrame');
const decFrameBtn = document.getElementById('decFrame');
const simulateBtn = document.getElementById('simulateBtn');
const randomBtn = document.getElementById('randomBtn');
const visualizerContainer = document.getElementById('visualizer');
const statsBar = document.getElementById('statsBar');
const algoRadios = document.getElementsByName('algo');

// Stats Elements
const totalPagesEl = document.getElementById('totalPages');
const totalFaultsEl = document.getElementById('totalFaults');
const totalHitsEl = document.getElementById('totalHits');
const hitRatioEl = document.getElementById('hitRatio');

// State
let frameCount = 3;

// --- Event Listeners ---

incFrameBtn.addEventListener('click', () => {
    if (frameCount < 10) {
        frameCount++;
        frameCountInput.value = frameCount;
    }
});

decFrameBtn.addEventListener('click', () => {
    if (frameCount > 1) {
        frameCount--;
        frameCountInput.value = frameCount;
    }
});

randomBtn.addEventListener('click', () => {
    const length = 15;
    const maxPage = 9;
    const randomArr = Array.from({length}, () => Math.floor(Math.random() * (maxPage + 1)));
    referenceInput.value = randomArr.join(' ');
});

simulateBtn.addEventListener('click', () => {
    const rawInput = referenceInput.value.trim();
    if (!rawInput) {
        alert("Please enter a reference string.");
        return;
    }
    
    // Parse input
    const referenceString = rawInput.split(/\s+/).map(num => parseInt(num)).filter(n => !isNaN(n));
    if (referenceString.length === 0) {
        alert("Invalid input. Please enter numbers separated by spaces.");
        return;
    }

    const selectedAlgo = Array.from(algoRadios).find(r => r.checked).value;
    
    let result;
    switch (selectedAlgo) {
        case 'FIFO':
            result = runFIFO(referenceString, frameCount);
            break;
        case 'LRU':
            result = runLRU(referenceString, frameCount);
            break;
        case 'OPTIMAL':
            result = runOptimal(referenceString, frameCount);
            break;
    }

    renderResults(referenceString, result);
});


// --- Algorithms ---

function runFIFO(pages, framesCount) {
    let frames = [];
    const steps = [];
    let hits = 0;
    let faults = 0;

<<<<<<< HEAD
    // We can use a simple array for frames. 
    // In FIFO, we replace the element at the 'oldest' index or similar logic.
    // A simple queue approach calls shift(). But standard replacement usually implies a circular or specific order.
    // Let's use a "queue" logic: 
    // - If miss and not full: push.
    // - If miss and full: shift() then push().
    // Wait, typical OS array-based FIFO: indices 0, 1, 2. Replace at index 0, then 1, then 2, then 0.
    
    // Better implementation for visualization:
    // Maintain the frames array and a pointer `nextToReplace`.
=======
  \
>>>>>>> cb60bd4c4841d15407431319ef218da27fba5ab8
    
    let nextToReplace = 0;

    pages.forEach(page => {
        let status = 'MISS';
        let victim = null;
        let framesSnapshot = [...frames]; // Snapshot before operation for reference if needed, or after? Usually we show state AFTER allocation.

        if (frames.includes(page)) {
            status = 'HIT';
            hits++;
        } else {
            status = 'MISS';
            faults++;
            if (frames.length < framesCount) {
                frames.push(page);
            } else {
                victim = frames[nextToReplace];
                frames[nextToReplace] = page;
                nextToReplace = (nextToReplace + 1) % framesCount;
            }
        }
        
        steps.push({
            current: page,
            frames: [...frames],
            status: status,
            victim: victim
        });
    });

    return { steps, hits, faults };
}

function runLRU(pages, framesCount) {
    let frames = [];
    const steps = [];
    let hits = 0;
    let faults = 0;

    // For LRU, we can't just use a simple pointer. We need to track usage.
    // We can use the array itself: valid pages.
    // If HIT: move that page to the end (most recently used).
    // If MISS & Space: push to end.
    // If MISS & Full: remove first (least recently used), push new to end.
    
    // VISUALIZATION CAVEAT: 
    // Physical frames don't "move". The page contents change.
    // If we just reorder the array, the visualization might look like pages are jumping slots.
    // To keep "physical frame slots" consistent, we should track (page, lastUsedTime).
    
    let frameSlots = Array(framesCount).fill(null); // { val: number, time: tick }
    
    pages.forEach((page, time) => {
        let status = 'MISS';
        let victim = null;

        // Check Hit
        const existingIndex = frameSlots.findIndex(slot => slot && slot.val === page);
        
        if (existingIndex !== -1) {
            status = 'HIT';
            hits++;
            frameSlots[existingIndex].time = time; // Update usage
        } else {
            status = 'MISS';
            faults++;
            
            // Check for empty slot
            const emptyIndex = frameSlots.findIndex(slot => slot === null);
            
            if (emptyIndex !== -1) {
                frameSlots[emptyIndex] = { val: page, time: time };
            } else {
                // Find LRU
                let lruIndex = 0;
                let minTime = Infinity;
                frameSlots.forEach((slot, idx) => {
                    if (slot.time < minTime) {
                        minTime = slot.time;
                        lruIndex = idx;
                    }
                });
                
                victim = frameSlots[lruIndex].val;
                frameSlots[lruIndex] = { val: page, time: time };
            }
        }
        
        steps.push({
            current: page,
            frames: frameSlots.map(s => s ? s.val : null),
            status: status,
            victim: victim
        });
    });

    return { steps, hits, faults };
}

function runOptimal(pages, framesCount) {
    // Optimal: Replace page that will not be used for longest period of time.
    let frames = Array(framesCount).fill(null);
    const steps = [];
    let hits = 0;
    let faults = 0;

    pages.forEach((page, currentIndex) => {
        let status = 'MISS';
        let victim = null;

        if (frames.includes(page)) {
            status = 'HIT';
            hits++;
        } else {
            status = 'MISS';
            faults++;
            
            if (frames.includes(null)) {
                // Fill empty
                const emptyIdx = frames.indexOf(null);
                frames[emptyIdx] = page;
            } else {
                // Find Optimal Victim
                // Look ahead for each page in frames
                let furthrestIndex = -1;
                let victimIndex = -1;

                frames.forEach((framePage, fIdx) => {
                    // Find next occurrence of framePage
                    let nextUse = -1;
                    for (let i = currentIndex + 1; i < pages.length; i++) {
                        if (pages[i] === framePage) {
                            nextUse = i;
                            break;
                        }
                    }

                    if (nextUse === -1) {
                        // Never used again, prime candidate
                        victimIndex = fIdx;
                        furthrestIndex = Infinity; 
                    } else {
                        if (nextUse > furthrestIndex && furthrestIndex !== Infinity) {
                            furthrestIndex = nextUse;
                            victimIndex = fIdx;
                        }
                    }
                });
                
                // If all pages appear again, the loop logic sets victimIndex correctly.
                // If multiple never appear, the FIRST one checking (or last) will take precedence.
                // We need to be careful with the loop above if we found an Infinity. 
                // Let's refine:
                if (victimIndex === -1) {
                     // Should not happen if frames not empty, but let's re-run cleanly
                     let maxDist = -1;
                     frames.forEach((val, idx) => {
                         let next = pages.slice(currentIndex + 1).indexOf(val);
                         if (next === -1) next = Infinity;
                         if (next > maxDist) {
                             maxDist = next;
                             victimIndex = idx;
                         }
                     });
                }

                victim = frames[victimIndex];
                frames[victimIndex] = page;
            }
        }

        steps.push({
            current: page,
            frames: [...frames],
            status: status,
            victim: victim
        });
    });

    return { steps, hits, faults };
}


// --- Rendering ---

function renderResults(referenceString, result) {
    visualizerContainer.innerHTML = '';
    
    // Update Stats
    statsBar.style.display = 'flex';
    totalPagesEl.textContent = referenceString.length;
    totalFaultsEl.textContent = result.faults;
    totalHitsEl.textContent = result.hits;
    hitRatioEl.textContent = `${((result.hits / referenceString.length) * 100).toFixed(1)}%`;

    // Render Steps
    result.steps.forEach((step, index) => {
        const card = document.createElement('div');
        card.className = 'step-card';
        card.style.animationDelay = `${index * 0.1}s`;

        // Inner HTML
        let framesHtml = '';
        for (let i = 0; i < frameCount; i++) {
            const val = step.frames[i];
            framesHtml += `<div class="frame-box">${val !== null && val !== undefined ? val : '-'}</div>`;
        }

        const statusClass = step.status === 'HIT' ? 'status-hit' : 'status-miss';
        
        card.innerHTML = `
            <div class="step-header">${step.current}</div>
            <div class="frames-container">
                ${framesHtml}
            </div>
            <div class="status-indicator ${statusClass}">${step.status}</div>
        `;

        visualizerContainer.appendChild(card);
    });
}
<<<<<<< HEAD
=======

>>>>>>> cb60bd4c4841d15407431319ef218da27fba5ab8
