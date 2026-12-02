import { useState, useEffect } from 'react';

// TODO: Write useJson(url): load url, return its data.

function Weather() {
  // TODO: Load the weather through useJson instead.
  const [info, setInfo] =
    useState(null);
  useEffect(() => {
    fetch('/api/weather')
      .then(res => res.json())
      .then(setInfo);
  }, []);
  if (!info) {
    return <p>Loading…</p>;
  }
  return <p>{info.temp} °C</p>;
}

function News() {
  // TODO: Load the news through useJson instead.
  const [info, setInfo] =
    useState(null);
  useEffect(() => {
    fetch('/api/news')
      .then(res => res.json())
      .then(setInfo);
  }, []);
  if (!info) {
    return <p>Loading…</p>;
  }
  return <p>{info.headline}</p>;
}
