const getAttockWeather = async (_req, res) => {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=33.76&longitude=72.36&current_weather=true&hourly=temperature_2m,relativehumidity_2m,windspeed_10m';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const data = await response.json();
    const current = data.current_weather || {};
    res.status(200).json({
      location: 'Attock / Kamra Cantt (33.76°N, 72.36°E)',
      source: 'open-meteo',
      temperatureC: current.temperature ?? 18,
      windSpeedKmh: current.windspeed ?? 9,
      weatherCode: current.weathercode ?? 0,
      condition:
        current.weathercode >= 61
          ? 'Light Rain — Carry Windbreaker'
          : current.temperature > 28
          ? 'Warm — Extra Hydration Recommended'
          : 'Clear & Crisp Running Weather',
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(200).json({
      location: 'Attock / Kamra Cantt (33.76°N, 72.36°E)',
      source: 'fallback',
      temperatureC: 17,
      windSpeedKmh: 8,
      weatherCode: 1,
      condition: 'Clear & Crisp Morning Conditions (Offline Fallback)',
      fetchedAt: new Date().toISOString(),
    });
  }
};

const aiCoachRespond = async (req, res) => {
  const { mode = 'recommender', distance = '10K', fitness = 'intermediate', question = '' } =
    req.body;

  if (mode === 'plan') {
    const weeks = distance === '21.1K' ? 10 : distance === '10K' ? 6 : 4;
    return res.status(200).json({
      title: `Attock Run Club ${weeks}-Week ${distance} Plan (${fitness})`,
      plan: [
        {
          week: 'Week 1–2',
          focus: 'Base Endurance at Kamra Cantt Park',
          sessions: 'Tue 5K Easy (6:15/km) • Thu Attock Stadium Intervals • Sat 8K Long Run',
        },
        {
          week: 'Week 3–4',
          focus: 'Tempo & Bridge Hills (Attock Khurd)',
          sessions: 'Tue 6K Steady • Thu 4x800m • Sat 10–14K Ghazi Barotha Canal',
        },
        {
          week: `Week ${weeks}`,
          focus: 'Taper & Race Week Hydration',
          sessions: 'Mon 4K Shakeout • Wed 3K Strides • Sun Race Day at Attock Marathon!',
        },
      ],
    });
  }

  if (mode === 'faq') {
    const q = String(question).toLowerCase();
    let answer =
      'Attock Run Club hosts 5 free weekly runs across Attock Stadium, Kamra Cantt, Hazro, Hasan Abdal, and Ghazi Barotha. Everyone from first-time walkers to 42.2K marathoners is welcome!';
    if (q.includes('bib') || q.includes('collect')) {
      answer =
        'BIB & timing chip collection happens 1 day before race day at Attock Stadium Gate 2 (10:00 AM – 6:00 PM). Bring your CNIC and Digital BIB code (ARC-XXXX).';
    } else if (q.includes('photo') || q.includes('40')) {
      answer =
        'With our Photo Buyer Reward, purchasing any race photo album gives you 40% back as an instant access code (like PHOTO40) for your next ARC race registration!';
    }
    return res.status(200).json({ answer });
  }

  return res.status(200).json({
    recommendation:
      fitness === 'beginner'
        ? 'Start with Tuesday 5K Easy Social at Attock Stadium (6:15 AM) and register for the 5 Km Fun Run at Attock Marathon 2027.'
        : fitness === 'advanced'
        ? 'Join Thursday Tempo on Attock Khurd Bridge and Saturday 16K Long Run along Ghazi Barotha Canal to prep for 21.1 Km / 42.2 Km.'
        : 'Join Wednesday Kamra Cantt Park 7K Pace Run and target the 10 Km Challenge at Attock Marathon 2027.',
  });
};

module.exports = { getAttockWeather, aiCoachRespond };
