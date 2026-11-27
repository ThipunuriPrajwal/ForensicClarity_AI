import React from 'react';

const TECH = ['React, React Router, Axios', 'Node.js, Express, Multer', 'Python, FastAPI, PyTorch, OpenCV', 'Real-ESRGAN x4plus (Hugging Face)', 'MySQL'];

export default function About() {
  return (
    <div className="page prose">
      <h2>About ForensicClarity AI</h2>
      <p>ForensicClarity AI is an intelligent surveillance footage enhancement system. It takes low-quality CCTV stills and produces a sharper, larger copy using AI super-resolution.</p>

      <h3>Objectives</h3>
      <ul>
        <li>Make low-resolution surveillance images easier to inspect.</li>
        <li>Keep every original upload unchanged.</li>
        <li>Record each enhancement so it can be reviewed later.</li>
        <li>Add noise reduction and low-light enhancement in future releases.</li>
      </ul>

      <h3>Technologies</h3>
      <ul>{TECH.map((t) => <li key={t}>{t}</li>)}</ul>

      <h3>How the enhancement works</h3>
      <p>Real-ESRGAN is a neural network trained to rebuild fine texture in degraded images. It upscales the image four times in each direction, predicting the detail that is likely to be there.</p>

      <h3>Forensic limitations</h3>
      <div className="alert">
        Enhanced images are AI-generated predictions. They can contain details that never existed in the original footage, such as invented textures, text or facial features. They are processed outputs, not verified forensic evidence, and must not be treated as independent verification of the original footage. Always keep and refer to the original file.
      </div>
    </div>
  );
}
