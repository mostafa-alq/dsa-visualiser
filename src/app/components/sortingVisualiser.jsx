"use client";

import React, { useState, useEffect, useRef } from 'react';
import './sortingVisualiser.css';

function SortingVisualiser() {
  const [array, setArray] = useState([]);
  const [barColors, setBarColours] = useState([]);
  const [speed, setSpeed] = useState(200);
  const [size, setSize] = useState(25);
  const [sliderSize, setSliderSize] = useState(25);
  const [animateBars, setAnimateBars] = useState(false);
  const [timeComplexity, setTimeComplexity] = useState('');
  const [isSorting, setIsSorting] = useState(false);
  const [isSorted, setIsSorted] = useState(false);
  const [status, setStatus] = useState('');
  const [elapsedTime, setElapsedTime] = useState(null);
  const abortRef = useRef(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const startTimer = () => {
    setElapsedTime(0);
    startTimeRef.current = performance.now();
    timerRef.current = setInterval(() => {
      setElapsedTime(performance.now() - startTimeRef.current);
    }, 50);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (startTimeRef.current !== null) {
      setElapsedTime(performance.now() - startTimeRef.current);
    }
  };

  const animateShuffle = async (initialArr) => {
    setStatus('Randomising');
    setAnimateBars(true);
    setBarColours(Array(initialArr.length).fill(''));
    const shuffled = [...initialArr];
    const numSwaps = initialArr.length * 2;
    for (let i = 0; i < numSwaps; i++) {
      if (abortRef.current) break;
      const a = Math.floor(Math.random() * shuffled.length);
      const b = Math.floor(Math.random() * shuffled.length);
      [shuffled[a], shuffled[b]] = [shuffled[b], shuffled[a]];
      setArray([...shuffled]);
      await new Promise(r => setTimeout(r, 5));
    }
    setAnimateBars(false);
    return [...shuffled];
  };

  useEffect(() => {
    abortRef.current = true;
    const sorted = Array.from({ length: size }, (_, i) => i + 1);
    setArray(sorted);
    setBarColours(Array(size).fill(''));
    setIsSorted(false);
    setTimeComplexity('');
    setIsSorting(true);
    setStatus('');
    setElapsedTime(null);
    setAnimateBars(false);

    const timeout = setTimeout(() => {
      abortRef.current = false;
      animateShuffle(sorted).then(() => {
        if (!abortRef.current) {
          setIsSorting(false);
          setStatus('Randomised');
        }
      });
    }, 300);

    return () => {
      clearTimeout(timeout);
      abortRef.current = true;
    };
  }, [size]);

  const stopSort = () => { abortRef.current = true; };

  // shared setup: shuffle if already sorted, return starting array
  const setupSort = async () => {
    setIsSorting(true);
    if (isSorted || status === 'Stopped') {
      setIsSorted(false);
      setTimeComplexity('');
      abortRef.current = false;
      const shuffled = await animateShuffle([...array]);
      if (abortRef.current) { setIsSorting(false); setStatus('Stopped'); return null; }
      await new Promise(r => setTimeout(r, 200));
      return shuffled;
    }
    return [...array];
  };

  const finishSort = async (arr, colours) => {
    stopTimer();
    for (let k = 0; k < arr.length; k++) colours[k] = 'green';
    setBarColours([...colours]);
    setIsSorted(true);
    setStatus('Sorted');

    await new Promise(r => setTimeout(r, 80));
    for (let k = 0; k < arr.length; k++) {
      colours[k] = '#166534';
      if (k > 0) colours[k - 1] = 'green';
      setBarColours([...colours]);
      await new Promise(r => setTimeout(r, 25));
    }
    colours[arr.length - 1] = 'green';
    setBarColours([...colours]);

    setIsSorting(false);
  };

  const abortSort = (arr) => {
    stopTimer();
    setBarColours(Array(arr.length).fill(''));
    setIsSorting(false);
    setStatus('Stopped');
  };

  // ── Bubble Sort ──────────────────────────────────────────────
  const bubbleSort = async () => {
    const startArr = await setupSort();
    if (!startArr) return;

    abortRef.current = false;
    startTimer();
    setStatus('Sorting');
    setTimeComplexity('Bubble Sort\nBest     O(n)\nAverage  O(n²)\nWorst    O(n²)');
    const arr = [...startArr];
    const colours = Array(arr.length).fill('');
    const delay = () => new Promise(r => setTimeout(r, 205 - speed));

    outer: for (let i = 0; i < arr.length - 1; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (abortRef.current) break outer;
        colours[j] = 'red';
        colours[j + 1] = 'red';
        setBarColours([...colours]);
        await delay();
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          setArray([...arr]);
          await delay();
        }
        colours[j] = '';
        colours[j + 1] = '';
        setBarColours([...colours]);
      }
      colours[arr.length - i - 1] = 'green';
      setBarColours([...colours]);
    }

    if (abortRef.current) { abortSort(arr); return; }
    colours[0] = 'green';
    setBarColours([...colours]);
    await finishSort(arr, colours);
  };

  // ── Insertion Sort ──────────────────────────────────────────────
  const insertionSort = async () => {
    const startArr = await setupSort();
    if (!startArr) return;

    abortRef.current = false;
    startTimer();
    setStatus('Sorting');
    setTimeComplexity('Insertion Sort\nBest     O(n)\nAverage  O(n²)\nWorst    O(n²)');
    const arr = [...startArr];
    const colours = Array(arr.length).fill('');
    const delay = () => new Promise(r => setTimeout(r, 255 - speed));

    let stopped = false;
    for (let i = 1; i < arr.length; i++) {
      if (abortRef.current) { stopped = true; break; }
      let key = arr[i];
      let j = i - 1;

      colours[i] = 'orange';
      setBarColours([...colours]);
      await delay();

      while (j >= 0 && arr[j] > key) {
        if (abortRef.current) { stopped = true; break; }
        colours[j] = 'red';
        colours[j + 1] = 'red';
        setBarColours([...colours]);
        await delay();
        arr[j + 1] = arr[j];
        setArray([...arr]);
        j--;
      }
      if (stopped) break;
      arr[j + 1] = key;
      setArray([...arr]);
      for (let k = 0; k <= i; k++) colours[k] = 'green';
      setBarColours([...colours]);
      await delay();
    }

    if (stopped || abortRef.current) { abortSort(arr); return; }
    await finishSort(arr, colours);
  };

  // ── Selection Sort ──────────────────────────────────────────────
  const selectionSort = async () => {
    const startArr = await setupSort();
    if (!startArr) return;

    abortRef.current = false;
    startTimer();
    setStatus('Sorting');
    setTimeComplexity('Selection Sort\nBest     O(n²)\nAverage  O(n²)\nWorst    O(n²)');
    const arr = [...startArr];
    const colours = Array(arr.length).fill('');
    const delay = () => new Promise(r => setTimeout(r, 205 - speed));

    for (let i = 0; i < arr.length - 1; i++) {
      if (abortRef.current) break;
      let minIdx = i;
      colours[i] = 'red';
      setBarColours([...colours]);

      for (let j = i + 1; j < arr.length; j++) {
        if (abortRef.current) break;
        colours[j] = 'orange';
        setBarColours([...colours]);
        await delay();
        if (arr[j] < arr[minIdx]) {
          colours[minIdx] = '';
          minIdx = j;
          colours[j] = 'red';
        } else {
          colours[j] = '';
        }
        setBarColours([...colours]);
      }

      if (abortRef.current) break;
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      colours[minIdx] = '';
      colours[i] = 'green';
      setArray([...arr]);
      setBarColours([...colours]);
      await delay();
    }

    if (abortRef.current) { abortSort(arr); return; }
    await finishSort(arr, colours);
  };

  // ── Merge Sort ──────────────────────────────────────────────
  const mergeSort = async () => {
    const startArr = await setupSort();
    if (!startArr) return;

    abortRef.current = false;
    startTimer();
    setStatus('Sorting');
    setTimeComplexity('Merge Sort\nBest     O(n log n)\nAverage  O(n log n)\nWorst    O(n log n)');
    const arr = [...startArr];
    const colours = Array(arr.length).fill('');
    const delay = () => new Promise(r => setTimeout(r, 205 - speed));

    const merge = async (left, mid, right) => {
      for (let x = left; x <= right; x++) colours[x] = 'orange';
      setBarColours([...colours]);

      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);
      let i = 0, j = 0, k = left;

      while (i < leftArr.length && j < rightArr.length) {
        if (abortRef.current) return;
        if (leftArr[i] <= rightArr[j]) arr[k] = leftArr[i++];
        else arr[k] = rightArr[j++];
        colours[k] = 'red';
        setArray([...arr]);
        setBarColours([...colours]);
        await delay();
        colours[k] = 'green';
        k++;
      }
      while (i < leftArr.length) {
        if (abortRef.current) return;
        arr[k] = leftArr[i++];
        colours[k] = 'red';
        setArray([...arr]);
        setBarColours([...colours]);
        await delay();
        colours[k] = 'green';
        k++;
      }
      while (j < rightArr.length) {
        if (abortRef.current) return;
        arr[k] = rightArr[j++];
        colours[k] = 'red';
        setArray([...arr]);
        setBarColours([...colours]);
        await delay();
        colours[k] = 'green';
        k++;
      }
    };

    const sort = async (left, right) => {
      if (abortRef.current || left >= right) return;
      const mid = Math.floor((left + right) / 2);
      await sort(left, mid);
      if (abortRef.current) return;
      await sort(mid + 1, right);
      if (abortRef.current) return;
      await merge(left, mid, right);
    };

    await sort(0, arr.length - 1);
    if (abortRef.current) { abortSort(arr); return; }
    await finishSort(arr, colours);
  };

  // ── Quick Sort ──────────────────────────────────────────────
  const quickSort = async () => {
    const startArr = await setupSort();
    if (!startArr) return;

    abortRef.current = false;
    startTimer();
    setStatus('Sorting');
    setTimeComplexity('Quick Sort\nBest     O(n log n)\nAverage  O(n log n)\nWorst    O(n²)');
    const arr = [...startArr];
    const colours = Array(arr.length).fill('');
    const delay = () => new Promise(r => setTimeout(r, 205 - speed));

    const partition = async (low, high) => {
      colours[high] = 'orange';
      setBarColours([...colours]);
      let i = low - 1;

      for (let j = low; j < high; j++) {
        if (abortRef.current) return -1;
        colours[j] = 'red';
        setBarColours([...colours]);
        await delay();
        if (arr[j] <= arr[high]) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          setArray([...arr]);
        }
        colours[j] = '';
        setBarColours([...colours]);
      }

      if (abortRef.current) return -1;
      i++;
      [arr[i], arr[high]] = [arr[high], arr[i]];
      colours[high] = '';
      colours[i] = 'green';
      setArray([...arr]);
      setBarColours([...colours]);
      await delay();
      return i;
    };

    const sort = async (low, high) => {
      if (abortRef.current || low >= high) return;
      const pivotIdx = await partition(low, high);
      if (abortRef.current || pivotIdx === -1) return;
      await sort(low, pivotIdx - 1);
      if (abortRef.current) return;
      await sort(pivotIdx + 1, high);
    };

    await sort(0, arr.length - 1);
    if (abortRef.current) { abortSort(arr); return; }
    await finishSort(arr, colours);
  };

  return (
    <div className="sorting-visualiser">

      <div className="vis-band">
        <div className="vis-header">
          <span className="eyebrow">Sorting Visualiser</span>
          <h1>Algorithms in motion.</h1>
        </div>
        <div className="time-complexity-text"
          style={{ visibility: timeComplexity ? 'visible' : 'hidden' }}>
          <pre>{timeComplexity || 'placeholder\nplaceholder\nplaceholder\nplaceholder'}</pre>
        </div>
        <div className="array-container">
          {array.map((value, idx) => (
            <div
              className={`array-bar dynamic${animateBars ? ' animated' : ''}`}
              key={idx}
              style={{
                '--bar-height': `${(value / array.length) * 264}px`,
                '--bar-width': `${180 / size}%`,
                backgroundColor: barColors[idx] || '',
              }}
            ></div>
          ))}
        </div>
        <button
          onClick={stopSort}
          className="stop-button"
          style={{ visibility: status === 'Sorting' ? 'visible' : 'hidden' }}
        >Stop</button>
      </div>

      <div className="gradient-ribbon"></div>

      <div className="controls-band">
        <div className="controls">
          <div className="sliders">
            <div className="slider-container">
              <label htmlFor="speed-slider">Speed</label>
              <input
                id="speed-slider"
                type="range"
                min="5"
                max="200"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                disabled={isSorting}
              />
              <span className="slider-value">{205 - speed}ms</span>
            </div>
            <div className="slider-container">
              <label htmlFor="size-slider">Size</label>
              <input
                id="size-slider"
                type="range"
                min="10"
                max="50"
                value={sliderSize}
                onChange={(e) => setSliderSize(Number(e.target.value))}
                onMouseUp={(e) => setSize(Number(e.target.value))}
                onTouchEnd={(e) => setSize(Number(e.target.value))}
                disabled={isSorting}
              />
              <span className="slider-value">{sliderSize}</span>
            </div>
          </div>

          <div className="button-row">
            <button onClick={bubbleSort} disabled={isSorting}>Bubble Sort</button>
            <button onClick={insertionSort} disabled={isSorting}>Insertion Sort</button>
            <button onClick={selectionSort} disabled={isSorting}>Selection Sort</button>
            <button onClick={mergeSort} disabled={isSorting}>Merge Sort</button>
            <button onClick={quickSort} disabled={isSorting}>Quick Sort</button>
          </div>

          <div className="status-row">
            <span className={`status-badge status-${status.toLowerCase()}`}
              style={{ visibility: status ? 'visible' : 'hidden' }}>
              {status || 'x'}
            </span>
            <span className="timer" style={{ visibility: elapsedTime !== null ? 'visible' : 'hidden' }}>
              {elapsedTime !== null ? `${(elapsedTime / 1000).toFixed(2)}s` : '0.00s'}
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}

export default SortingVisualiser;
