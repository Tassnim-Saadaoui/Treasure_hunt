import type { ChallengeDefinition, ChallengeId } from '../domain/hunt/types';

/** Existing content IDs in the new trail order: 5, 1, 2, 4, 3, 6. */
export const CHALLENGE_CONTENT_ID_BY_STAGE: readonly ChallengeId[] = [5, 1, 2, 4, 3, 6];
export const DRONE_ACCESS_CODE = '20';

const CONTENT_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 1,
    numberLabel: 'Challenge 1',
    difficulty: 'Warm-up',
    title: 'Gérard’s QR Trail',
    discipline: 'Real-World Clue',
    shortPrompt: 'Use the drum signal’s landmark to find and scan the QR code.',
    storyBrief:
      'The rhythm points to a QR code hidden at a campus door. Scanning it unlocks the flight log of a campus delivery drone. Its camera video is saved on the drone and can be uploaded when it returns to ISSATSo.',
    locationHint: 'Use the picture hints to find the door and QR code',
    hints: [
      'Look for this door to find the QR code.',
      'Look for the letter F painted on the wall beside the door.',
    ],
    clueToken: 'ISSATSO-UAV-LOG-0042',
    estimatedMinutes: 2,
    side: 'left',
  },
  {
    id: 2,
    numberLabel: 'Challenge 2',
    difficulty: 'Intermediate',
    title: 'The Campus Delivery Drone',
    discipline: 'Real-World Problem Solving',
    shortPrompt: 'Check the drone’s readings to find out why it stopped flying.',
    storyBrief:
      'The drone’s camera filmed Gérard taking part of Barbe-Rouillée’s map. Then the drone stopped flying. Check its readings to find the problem. The code on the package label can release it in the next challenge.',
    locationHint: 'The drone’s last known location',
    hints: [
      'Check the package weight and inspect the parcel in the scene.',
      'The cardboard parcel is soaked; its real weight may not match the label.',
    ],
    clueToken: 'LAST POSITION',
    estimatedMinutes: 5,
    side: 'right',
  },
  {
    id: 3,
    numberLabel: 'Challenge 3',
    difficulty: 'Intermediate',
    title: 'Gérard’s Three-Chatbot Trail',
    discipline: 'Logic Challenge',
    shortPrompt: 'Use the three chatbots’ clues to find the archive report about Gérard’s nest.',
    storyBrief:
      'The drone’s video is uploaded to the ISSATSo archive computers. It shows Gérard entering the archive. Three chatbots—Alpha, Beta, and Gamma—compare the video with the archive records. One always tells the truth; the other two always lie. Use their clues to find the report about Gérard’s nest.',
    locationHint: 'The archive computers at ISSATSo',
    hints: [
      'Exactly one chatbot tells the truth. Test each possible terminal and count how many statements become true.',
      'Check the statements as if the nest report were in Alpha. Does exactly one chatbot tell the truth?',
    ],
    clueToken: 'ALPHA',
    estimatedMinutes: 5,
    side: 'left',
  },
  {
    id: 4,
    numberLabel: 'Challenge 4',
    difficulty: 'Intermediate',
    title: 'Fly the Drone Back to ISSATSo',
    discipline: 'Navigation and Observation',
    shortPrompt: 'Use the code on the package label to release it, then guide the drone back to ISSATSo.',
    storyBrief:
      'The package is too heavy, so the drone cannot fly. Enter the code on its label to release it. Guide the drone through the storm back to ISSATSo. When it arrives, its saved video is uploaded to the archive computers.',
    locationHint: 'The safe route back to ISSATSo',
    hints: [
      'The red cells are storm areas that block the drone.',
      'Move one square at a time to guide the drone back to ISSATSo.',
    ],
    clueToken: 'TERMINALS',
    estimatedMinutes: 4,
    side: 'right',
  },
  {
    id: 5,
    numberLabel: 'Challenge 5',
    difficulty: 'Hard',
    title: 'Barbe-Rouillée’s Drum Signal',
    discipline: 'Listening and Deduction',
    shortPrompt: 'Complete the pirate’s drum signal to learn what to look for at the QR-code stop.',
    storyBrief:
      'Barbe-Rouillée left a coded rhythm that points to a door on campus. Listen to the pattern and fill in its final beats to learn what to look for.',
    locationHint: 'A campus door with a QR code',
    hints: [
      'Listen to the three measures and identify the repeating pattern.',
      'The complete sequence ends with the notes S, then P.',
    ],
    clueToken: 'LOOK FOR A DOOR',
    estimatedMinutes: 3,
    side: 'left',
  },
  {
    id: 6,
    numberLabel: 'Challenge 6',
    difficulty: 'Final Boss',
    title: 'Barbe-Rouillée’s Treasure Map',
    discipline: 'Navigation and Observation',
    shortPrompt: 'Reassemble the campus map, then search for the hidden clue map at the red X.',
    storyBrief:
      'Barbe-Rouillée hid a treasure on the ISSATSo campus and marked where a clue map is hidden on his campus map. Gérard stole the map and tore it into twelve pieces. Reassemble it, go to the red X, and use the hidden clue map to find the treasure.',
    locationHint: 'ISSATSo campus, Sousse',
    hints: [
      'Use the building labels and paths to orient yourself on the campus map.',
      'The red X marks where to search for the hidden clue map, not the treasure itself.',
    ],
    clueToken: 'X',
    estimatedMinutes: 2,
    side: 'right',
  },
];

/** Stage IDs describe progression order; content IDs keep page implementations identifiable. */
export const CHALLENGES: ChallengeDefinition[] = CHALLENGE_CONTENT_ID_BY_STAGE.map(
  (contentId, index) => {
    const content = CONTENT_CHALLENGES.find((challenge) => challenge.id === contentId);
    if (!content) throw new Error(`Challenge content ${contentId} is missing.`);
    return {
      ...content,
      id: (index + 1) as ChallengeId,
      numberLabel: `Challenge ${index + 1}`,
    };
  }
);

export function getChallengeById(id: number): ChallengeDefinition | undefined {
  return CHALLENGES.find((challenge) => challenge.id === id);
}
