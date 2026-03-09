import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon, ChevronRight, ChevronLeft, RotateCcw, CheckCircle2, Lock, Plus, Trash2, X, PenTool } from 'lucide-react';
import clsx from 'clsx';
import axios from 'axios';
import { useAppContext } from '../context/AppContext';

// Enhanced data with sources (placeholders where not available in original)
const morningAdhkar = [
  { id: 'm1', text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ.', source: 'آية الكرسي', target: 1 },
  { id: 'm2', text: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', source: 'سورة الإخلاص', target: 3 },
  { id: 'm3', text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', source: 'سورة الفلق', target: 3 },
  { id: 'm4', text: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', source: 'سورة الناس', target: 3 },
  { id: 'm5', text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ. رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.', source: 'رواه مسلم', target: 1 },
  { id: 'm6', text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.', source: 'رواه الترمذي', target: 1 },
  { id: 'm7', text: 'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.', source: 'رواه أبو داود', target: 4 },
  { id: 'm8', text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ. أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.', source: 'سيد الاستغفار', target: 1 },
  { id: 'm9', text: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.', source: 'رواه أبو داود', target: 1 },
  { id: 'm10', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ. اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي. اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي. اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.', source: 'رواه أبو داود', target: 1 },
  { id: 'm11', text: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.', source: 'رواه الترمذي', target: 1 },
  { id: 'm12', text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', source: 'رواه أبو داود', target: 3 },
  { id: 'm13', text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ.', source: 'رواه أبو داود', target: 3 },
  { id: 'm14', text: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ ﷺ نَبِيًّا.', source: 'رواه أبو داود', target: 3 },
  { id: 'm15', text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.', source: 'رواه أبو داود', target: 7 },
  { id: 'm16', text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.', source: 'رواه الحاكم', target: 1 },
  { id: 'm17', text: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ وَعَلَى كَلِمَةِ الْإِخْلَاصِ وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.', source: 'رواه أحمد', target: 1 },
  { id: 'm18', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.', source: 'رواه مسلم', target: 100 },
  { id: 'm19', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', source: 'رواه البخاري ومسلم', target: 100 },
  { id: 'm20', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.', source: 'رواه البخاري ومسلم', target: 100 },
  { id: 'm21', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.', source: 'رواه الطبراني', target: 10 },
  { id: 'm22', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ.', source: 'رواه مسلم', target: 3 },
];

const eveningAdhkar = [
  { id: 'e1', text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ.', source: 'آية الكرسي', target: 1 },
  { id: 'e2', text: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', source: 'سورة الإخلاص', target: 3 },
  { id: 'e3', text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', source: 'سورة الفلق', target: 3 },
  { id: 'e4', text: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', source: 'سورة الناس', target: 3 },
  { id: 'e5', text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا. رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.', source: 'رواه مسلم', target: 1 },
  { id: 'e6', text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ.', source: 'رواه الترمذي', target: 1 },
  { id: 'e7', text: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.', source: 'رواه أبو داود', target: 4 },
  { id: 'e8', text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ. أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.', source: 'سيد الاستغفار', target: 1 },
  { id: 'e9', text: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.', source: 'رواه أبو داود', target: 1 },
  { id: 'e10', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ. اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي. اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي. اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.', source: 'رواه أبو داود', target: 1 },
  { id: 'e11', text: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.', source: 'رواه الترمذي', target: 1 },
  { id: 'e12', text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', source: 'رواه أبو داود', target: 3 },
  { id: 'e13', text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ.', source: 'رواه أبو داود', target: 3 },
  { id: 'e14', text: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ ﷺ نَبِيًّا.', source: 'رواه أبو داود', target: 3 },
  { id: 'e15', text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.', source: 'رواه أبو داود', target: 7 },
  { id: 'e16', text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.', source: 'رواه الحاكم', target: 1 },
  { id: 'e17', text: 'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ وَعَلَى كَلِمَةِ الْإِخْلَاصِ وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.', source: 'رواه أحمد', target: 1 },
  { id: 'e18', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.', source: 'رواه مسلم', target: 100 },
  { id: 'e19', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', source: 'رواه البخاري ومسلم', target: 100 },
  { id: 'e20', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.', source: 'رواه البخاري ومسلم', target: 100 },
  { id: 'e21', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.', source: 'رواه الطبراني', target: 10 },
  { id: 'e22', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ.', source: 'رواه مسلم', target: 3 },
];

interface CustomDhikr {
  id: string;
  text: string;
  target: number;
  source: string;
}

export const Adhkar: React.FC = () => {
  const { addPoints, state, markMorningAdhkarCompleted, markEveningAdhkarCompleted } = useAppContext();
  const [activeTab, setActiveTab] = useState<'morning' | 'evening' | 'custom'>('morning');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('adhkar_progress');
    const savedDate = localStorage.getItem('adhkar_date');
    const today = new Date().toISOString().split('T')[0];

    if (savedDate !== today) {
      localStorage.setItem('adhkar_date', today);
      return {}; // Reset progress for new day
    }

    return saved ? JSON.parse(saved) : {};
  });
  const [customAdhkar, setCustomAdhkar] = useState<CustomDhikr[]>(() => {
    const saved = localStorage.getItem('custom_adhkar');
    return saved ? JSON.parse(saved) : [];
  });
  const [direction, setDirection] = useState(0); // -1 for prev, 1 for next
  const [prayerTimes, setPrayerTimes] = useState<any>(null);
  const [availablePeriod, setAvailablePeriod] = useState<'morning' | 'evening' | 'both'>('both');
  
  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDhikrText, setNewDhikrText] = useState('');
  const [newDhikrTarget, setNewDhikrTarget] = useState(33);
  const [confirmDialog, setConfirmDialog] = useState<{ message: string, action: () => void } | null>(null);

  const adhkarList = activeTab === 'morning' ? morningAdhkar : 
                     activeTab === 'evening' ? eveningAdhkar : customAdhkar;
  
  const currentDhikr = adhkarList[currentIndex];
  const currentCount = currentDhikr ? (progress[currentDhikr.id] || 0) : 0;
  const isCompleted = currentDhikr ? (currentCount >= currentDhikr.target) : false;

  // Persistence
  useEffect(() => {
    localStorage.setItem('adhkar_progress', JSON.stringify(progress));
    localStorage.setItem('adhkar_date', new Date().toISOString().split('T')[0]);

    // Check for completion
    const isMorningComplete = morningAdhkar.every(d => (progress[d.id] || 0) >= d.target);
    if (isMorningComplete && !state.morningAdhkarCompleted) {
      markMorningAdhkarCompleted();
    }

    const isEveningComplete = eveningAdhkar.every(d => (progress[d.id] || 0) >= d.target);
    if (isEveningComplete && !state.eveningAdhkarCompleted) {
      markEveningAdhkarCompleted();
    }
  }, [progress, state.morningAdhkarCompleted, state.eveningAdhkarCompleted, markMorningAdhkarCompleted, markEveningAdhkarCompleted]);

  useEffect(() => {
    localStorage.setItem('custom_adhkar', JSON.stringify(customAdhkar));
  }, [customAdhkar]);

  // Fetch Prayer Times & Determine Availability
  useEffect(() => {
    if (state.userLocation) {
      const fetchData = async () => {
        try {
          const res = await axios.get(`https://api.aladhan.com/v1/timings?latitude=${state.userLocation!.lat}&longitude=${state.userLocation!.lon}&method=5`);
          setPrayerTimes(res.data.data.timings);
        } catch (error) {
          console.error('Error fetching prayer times', error);
        }
      };
      fetchData();
    }
  }, [state.userLocation]);

  useEffect(() => {
    if (prayerTimes) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const timeToMinutes = (timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
      };

      const fajr = timeToMinutes(prayerTimes.Fajr);
      const asr = timeToMinutes(prayerTimes.Asr);

      // Logic:
      // Morning: Fajr <= Now < Asr
      // Evening: Asr <= Now OR Now < Fajr (technically next day's Fajr, but effectively night)
      
      if (currentMinutes >= fajr && currentMinutes < asr) {
        setAvailablePeriod('morning');
        if (activeTab !== 'custom') {
          setActiveTab('morning');
          setCurrentIndex(0);
        }
      } else {
        setAvailablePeriod('evening');
        if (activeTab !== 'custom') {
          setActiveTab('evening');
          setCurrentIndex(0);
        }
      }
    }
  }, [prayerTimes]);

  const handleTabChange = (tab: 'morning' | 'evening' | 'custom') => {
    if (activeTab !== tab) {
      setActiveTab(tab);
      setCurrentIndex(0);
      setDirection(0);
    }
  };

  const handleTap = () => {
    if (!currentDhikr) return;
    
    if (isCompleted) {
      if (currentIndex < adhkarList.length - 1) {
        setDirection(1);
        setCurrentIndex(prev => prev + 1);
      }
      return;
    }

    if (currentCount < currentDhikr.target) {
      const newCount = currentCount + 1;
      setProgress(prev => ({ ...prev, [currentDhikr.id]: newCount }));
      
      // Add 1 point for every single adhkar tap
      addPoints(1);

      if (newCount === currentDhikr.target) {
        if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
        addPoints(5);
        
        const completedId = currentDhikr.id;
        // Auto-advance to the next dhikr after a short delay
        setTimeout(() => {
          setCurrentIndex(prev => {
            // Only auto-advance if we are still on the same dhikr
            if (prev < adhkarList.length - 1 && adhkarList[prev].id === completedId) {
              setDirection(1);
              return prev + 1;
            }
            return prev;
          });
        }, 800);
      } else {
        if (navigator.vibrate) navigator.vibrate(20);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < adhkarList.length - 1) {
      setDirection(1);
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const resetCurrent = () => {
    if (!currentDhikr) return;
    setConfirmDialog({
      message: 'هل تريد إعادة تعيين عداد هذا الذكر؟',
      action: () => {
        setProgress(prev => ({ ...prev, [currentDhikr.id]: 0 }));
        setConfirmDialog(null);
      }
    });
  };

  const resetAllInTab = () => {
    setConfirmDialog({
      message: 'هل تريد إعادة تعيين جميع أذكار هذه القائمة؟',
      action: () => {
        const idsToReset = adhkarList.map(d => d.id);
        setProgress(prev => {
          const newProgress = { ...prev };
          idsToReset.forEach(id => {
            delete newProgress[id];
          });
          return newProgress;
        });
        setCurrentIndex(0);
        setDirection(-1);
        setConfirmDialog(null);
      }
    });
  };

  const handleAddDhikr = () => {
    if (!newDhikrText.trim()) return;
    
    const newDhikr: CustomDhikr = {
      id: `c_${Date.now()}`,
      text: newDhikrText,
      target: newDhikrTarget,
      source: 'ذكر خاص'
    };

    setCustomAdhkar(prev => {
      const newList = [...prev, newDhikr];
      setActiveTab('custom');
      setCurrentIndex(newList.length - 1);
      setDirection(1);
      return newList;
    });
    
    setNewDhikrText('');
    setNewDhikrTarget(33);
    setShowAddModal(false);
  };

  const handleDeleteDhikr = () => {
    if (!currentDhikr || activeTab !== 'custom') return;
    
    setConfirmDialog({
      message: 'هل أنت متأكد من حذف هذا الذكر؟',
      action: () => {
        const newList = customAdhkar.filter(d => d.id !== currentDhikr.id);
        setCustomAdhkar(newList);
        
        // Adjust index if needed
        if (currentIndex >= newList.length) {
          setCurrentIndex(Math.max(0, newList.length - 1));
        }
        
        // Clean up progress
        const newProgress = { ...progress };
        delete newProgress[currentDhikr.id];
        setProgress(newProgress);
        setConfirmDialog(null);
      }
    });
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95
    })
  };

  const isTabLocked = (tab: 'morning' | 'evening') => {
    if (availablePeriod === 'both') return false;
    return availablePeriod !== tab;
  };

  return (
    <div className="min-h-full flex flex-col bg-stone-100 dark:bg-stone-950 pb-6 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#0d9488 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      <header className="sticky top-0 z-10 p-4 bg-white/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200 dark:border-stone-800">
        <div className="flex bg-stone-100 dark:bg-stone-800 p-1 rounded-2xl relative max-w-md mx-auto w-full">
          <div 
            className="absolute top-1 bottom-1 w-[calc(33.33%-4px)] bg-white dark:bg-stone-700 rounded-xl shadow-sm transition-transform duration-300 ease-in-out"
            style={{ 
              transform: activeTab === 'morning' ? 'translateX(0)' : 
                         activeTab === 'evening' ? 'translateX(-100%)' : 'translateX(-200%)', 
              right: '4px' 
            }}
          />
          <button 
            onClick={() => !isTabLocked('morning') && handleTabChange('morning')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-bold relative z-10 transition-colors rounded-xl whitespace-nowrap px-2",
              activeTab === 'morning' ? "text-teal-700 dark:text-teal-300" : "text-stone-500",
              isTabLocked('morning') && "opacity-50 cursor-not-allowed"
            )}
          >
            {isTabLocked('morning') ? <Lock className="w-3 h-3" /> : <Sun className="w-3 h-3 sm:w-4 sm:h-4" />} 
            الصباح
          </button>
          <button 
            onClick={() => !isTabLocked('evening') && handleTabChange('evening')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-bold relative z-10 transition-colors rounded-xl whitespace-nowrap px-2",
              activeTab === 'evening' ? "text-indigo-700 dark:text-indigo-300" : "text-stone-500",
              isTabLocked('evening') && "opacity-50 cursor-not-allowed"
            )}
          >
            {isTabLocked('evening') ? <Lock className="w-3 h-3" /> : <Moon className="w-3 h-3 sm:w-4 sm:h-4" />} 
            المساء
          </button>
          <button 
            onClick={() => handleTabChange('custom')}
            className={clsx(
              "flex-1 flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-bold relative z-10 transition-colors rounded-xl whitespace-nowrap px-2",
              activeTab === 'custom' ? "text-emerald-700 dark:text-emerald-300" : "text-stone-500"
            )}
          >
            <PenTool className="w-3 h-3 sm:w-4 sm:h-4" /> 
            أذكاري
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-between p-4 max-w-lg mx-auto w-full h-full">
        
        {/* Empty State for Custom Adhkar */}
        {activeTab === 'custom' && adhkarList.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-stone-200 dark:bg-stone-800 rounded-full flex items-center justify-center mb-4">
              <PenTool className="w-8 h-8 text-stone-400" />
            </div>
            <h3 className="text-xl font-bold text-stone-700 dark:text-stone-300 mb-2">لا توجد أذكار خاصة</h3>
            <p className="text-stone-500 dark:text-stone-400 mb-6">أضف أذكارك الخاصة لتظهر هنا</p>
            <button 
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-teal-500/20 hover:bg-teal-700 transition-colors"
            >
              <Plus className="w-5 h-5" /> إضافة ذكر جديد
            </button>
          </div>
        ) : (
          <>
            {/* Completion Banner */}
            {((activeTab === 'morning' && state.morningAdhkarCompleted) || 
              (activeTab === 'evening' && state.eveningAdhkarCompleted)) && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 text-white p-3 rounded-2xl mb-4 text-center font-bold text-sm shadow-lg flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                🎉 لقد أتممت أذكار {activeTab === 'morning' ? 'الصباح' : 'المساء'} بنجاح! (+500 نقطة)
              </motion.div>
            )}

            {/* Progress Bar */}
            <div className="w-full flex items-center gap-2 mb-4 px-2">
              <div className="flex-1 h-2 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-teal-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / adhkarList.length) * 100}%` }}
                />
              </div>
              <span className="text-xs font-bold text-stone-400 font-mono">
                {currentIndex + 1} / {adhkarList.length}
              </span>
            </div>

            {/* Card Container */}
            <div className="relative w-full flex-1 flex items-center justify-center min-h-[350px] z-0">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={currentDhikr?.id || 'empty'}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="absolute w-full cursor-pointer"
                  onClick={() => handleTap()}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={clsx(
                    "bg-white dark:bg-stone-900 rounded-[2rem] shadow-xl border p-6 relative overflow-hidden transition-colors max-h-[60vh] overflow-y-auto",
                    isCompleted ? "border-teal-500 dark:border-teal-500 ring-2 ring-teal-500/20" : "border-stone-100 dark:border-stone-800"
                  )}>
                    
                    {/* Delete button for custom adhkar */}
                    {activeTab === 'custom' && (
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleDeleteDhikr(); 
                        }}
                        className="absolute top-4 left-4 p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors z-10"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}

                    <div className="flex flex-col justify-center items-center text-center select-none">
                      <p className="font-serif text-lg md:text-2xl leading-loose text-stone-800 dark:text-stone-100 mb-6" dir="rtl">
                        {currentDhikr?.text}
                      </p>
                      <p className="text-sm text-teal-600 dark:text-teal-400 font-medium bg-teal-50 dark:bg-teal-900/20 px-3 py-1 rounded-lg">
                        {currentDhikr?.source}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Controls Area */}
            <div className="w-full mt-8 space-y-6 relative z-10">
              
              {/* Main Counter Button */}
              <div className="flex justify-center items-center gap-8">
                <button 
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="p-3 rounded-full text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>

                <div className="relative w-32 h-32 flex items-center justify-center">
                  {/* Ring Progress - Positioned absolutely behind the button */}
                  <div className="absolute inset-0 pointer-events-none">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="60"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-stone-200 dark:text-stone-800"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="60"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 60}
                        strokeDashoffset={2 * Math.PI * 60 * (1 - currentCount / (currentDhikr?.target || 1))}
                        className={clsx(
                          "transition-all duration-300",
                          isCompleted ? "text-teal-500" : "text-teal-600"
                        )}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  
                  {/* The Button Itself - Positioned relatively to take up the space */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleTap();
                    }}
                    className={clsx(
                      "w-28 h-28 rounded-full shadow-lg flex items-center justify-center transition-all active:scale-95 touch-manipulation z-10",
                      isCompleted 
                        ? "bg-teal-500 text-white cursor-pointer" 
                        : "bg-white dark:bg-stone-800 text-teal-700 dark:text-teal-300 hover:bg-stone-50 dark:hover:bg-stone-700"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-10 h-10" />
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="text-4xl font-bold font-mono">{currentCount}</span>
                        <span className="text-xs font-medium opacity-60 uppercase tracking-widest">Count</span>
                      </div>
                    )}
                  </button>
                </div>

                <button 
                  onClick={handleNext}
                  disabled={currentIndex === adhkarList.length - 1}
                  className="p-3 rounded-full text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
              </div>

              {/* Target Indicator & Add Button */}
              <div className="flex justify-center gap-4">
                 <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-100 dark:border-stone-800">
                   <span className="text-xs text-stone-500 uppercase tracking-wider">الهدف</span>
                   <span className="text-lg font-bold font-mono text-stone-800 dark:text-stone-200">{currentDhikr?.target || 0}</span>
                 </div>
                 
                 <button 
                   onClick={resetCurrent}
                   title="إعادة تعيين هذا الذكر"
                   className="flex items-center justify-center w-10 h-10 bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-100 dark:border-stone-800 text-stone-400 hover:text-red-500 transition-colors"
                 >
                   <RotateCcw className="w-4 h-4" />
                 </button>

                 <button 
                   onClick={resetAllInTab}
                   title="إعادة تعيين القائمة كاملة"
                   className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-stone-900 rounded-xl shadow-sm border border-stone-100 dark:border-stone-800 text-stone-400 hover:text-red-500 transition-colors"
                 >
                   <RotateCcw className="w-4 h-4" />
                   <span className="text-xs font-bold">الكل</span>
                 </button>

                 {activeTab === 'custom' && (
                   <button 
                     onClick={() => setShowAddModal(true)}
                     className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl shadow-sm hover:bg-teal-700 transition-colors"
                   >
                     <Plus className="w-4 h-4" />
                   </button>
                 )}
              </div>

            </div>
          </>
        )}
      </div>

      {/* Add Dhikr Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 w-full max-w-md rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex justify-between items-center">
                <h3 className="font-bold text-lg text-stone-800 dark:text-stone-200">إضافة ذكر جديد</h3>
                <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-600 dark:text-stone-400 mb-2">نص الذكر</label>
                  <textarea 
                    value={newDhikrText}
                    onChange={(e) => setNewDhikrText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:ring-2 focus:ring-teal-500 outline-none resize-none h-32"
                    placeholder="اكتب الذكر هنا..."
                    dir="rtl"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-stone-600 dark:text-stone-400 mb-2">العدد المستهدف</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="number" 
                      value={newDhikrTarget}
                      onChange={(e) => setNewDhikrTarget(Number(e.target.value))}
                      className="flex-1 p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:ring-2 focus:ring-teal-500 outline-none text-center font-mono text-lg"
                      min="1"
                    />
                    <div className="flex gap-2">
                      {[33, 100, 1000].map(num => (
                        <button 
                          key={num}
                          onClick={() => setNewDhikrTarget(num)}
                          className={clsx(
                            "px-3 py-2 rounded-lg text-sm font-bold transition-colors",
                            newDhikrTarget === num 
                              ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300" 
                              : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                          )}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-stone-50 dark:bg-stone-800/50 flex gap-3">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-700 transition-colors"
                >
                  إلغاء
                </button>
                <button 
                  onClick={handleAddDhikr}
                  disabled={!newDhikrText.trim()}
                  className="flex-1 py-3 rounded-xl font-bold bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  حفظ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Confirm Modal */}
      <AnimatePresence>
        {confirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-stone-900 w-full max-w-sm rounded-2xl shadow-xl overflow-hidden"
            >
              <div className="p-6 text-center">
                <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200 mb-4">{confirmDialog.message}</h3>
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => setConfirmDialog(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-stone-600 hover:bg-stone-200 dark:text-stone-400 dark:hover:bg-stone-700 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={confirmDialog.action}
                    className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 transition-colors"
                  >
                    تأكيد
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
