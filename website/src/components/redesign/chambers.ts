/**
 * The four chambers: photos (UN Photo, from the UN Photo Flickr accounts,
 * downloaded on 10 December 2026, files unchanged; credit lines as the UN
 * Photo guidelines ask: "UN Photo/Name") and one plain paragraph on each
 * body. The cards crop the photos with CSS only. Always show `credit` with
 * the photo.
 */

export type ChamberCode = 'GA' | 'SC' | 'ECOSOC' | 'HRC'

export type Chamber = {
  code: ChamberCode
  name: string
  /** Where the body meets. */
  room: string
  photo: {
    src: string
    width: number
    height: number
    alt: string
    credit: string
    /** The overlay colour: a dark tone sampled from the photo (median-cut
     * palette of the whole image), so the gradient matches the photo. */
    tint: string
    licence: string
    licenceUrl: string | null
    sourceUrl: string
    /** CSS object-position for crops of the photo. */
    focus: string
    /** For the owner, not for visitors: what to fix before production. */
    caveat?: string
  }
  /** What the body is, in plain words (draft copy, written for this page). */
  about: string
}

export const CHAMBERS: Record<ChamberCode, Chamber> = {
  GA: {
    code: 'GA',
    name: 'General Assembly',
    room: 'General Assembly Hall, New York',
    photo: {
      src: '/images/chambers/ga.jpg',
      width: 2048,
      height: 1363,
      alt: 'The General Assembly Hall in New York before the general debate of 2015: the rows of delegation seats under the dome lights.',
      credit: 'UN Photo/Cia Pak',
      tint: '#4f4a2e',
      licence: 'UN Photo guidelines',
      licenceUrl: 'https://media.un.org/photo/en/guidelines',
      sourceUrl: 'https://www.flickr.com/photos/un_photo/21726534098/',
      focus: '50% 55%',
    },
    about:
      'The General Assembly is the main body where all 193 Member States meet, each with one vote. It meets every year from September, works through six Main Committees, and adopts resolutions on almost every subject, from peace and development to the budget. Its resolutions are recommendations to States, but they set most of the work of the Secretariat and approve the money for it.',
  },
  SC: {
    code: 'SC',
    name: 'Security Council',
    room: 'Security Council Chamber, New York',
    photo: {
      src: '/images/chambers/sc.jpg',
      width: 2048,
      height: 1365,
      alt: 'The empty Security Council Chamber: the horseshoe table under the mural by Per Krohg.',
      credit: 'UN Photo/Manuel Elías',
      tint: '#5b482e',
      licence: 'UN Photo guidelines',
      licenceUrl: 'https://media.un.org/photo/en/guidelines',
      sourceUrl: 'https://www.flickr.com/photos/un_photo/43377019454/',
      focus: '50% 45%',
    },
    about:
      'The Security Council is responsible for international peace and security. It has 15 members: five permanent members (China, France, the Russian Federation, the United Kingdom and the United States) and ten members elected for two years. All Member States must carry out its decisions. It sets up and renews peace operations, political missions and sanctions, and asks the Secretary-General to report on each situation.',
  },
  ECOSOC: {
    code: 'ECOSOC',
    name: 'Economic and Social Council',
    room: 'Economic and Social Council Chamber, New York',
    photo: {
      src: '/images/chambers/ecosoc.jpg',
      width: 2048,
      height: 1363,
      alt: 'The Economic and Social Council Chamber in New York during a meeting, with its striped curtain behind the podium.',
      credit: 'UN Photo/Manuel Elías',
      tint: '#6b3a1e',
      licence: 'UN Photo guidelines',
      licenceUrl: 'https://media.un.org/photo/en/guidelines',
      sourceUrl: 'https://www.flickr.com/photos/un_photo/31877677223/',
      focus: '50% 40%',
    },
    about:
      'The Economic and Social Council coordinates the economic, social and environmental work of the UN. Its 54 members are elected by the General Assembly for three years. It guides the functional and regional commissions, works in yearly cycles, and its resolutions and decisions direct much of the development work of the Secretariat and the UN system.',
  },
  HRC: {
    code: 'HRC',
    name: 'Human Rights Council',
    room: 'Human Rights and Alliance of Civilizations Room, Palais des Nations, Geneva',
    photo: {
      src: '/images/chambers/hrc.jpg',
      width: 2048,
      height: 1365,
      alt: 'Room XX of the Palais des Nations in Geneva, where the Human Rights Council meets, under the coloured ceiling by Miquel Barceló.',
      credit: 'UN Photo/Pierre Albouy',
      tint: '#4f6f7e',
      licence: 'UN Photo guidelines',
      licenceUrl: 'https://media.un.org/photo/en/guidelines',
      sourceUrl: 'https://www.flickr.com/photos/unisgeneva/25377822715/',
      focus: '50% 45%',
    },
    about:
      'The Human Rights Council is a body of 47 Member States elected by the General Assembly. It meets in Geneva at least three times a year. It sets up independent experts and commissions of inquiry, reviews every Member State in the Universal Periodic Review, and asks the High Commissioner for Human Rights and the Secretary-General for reports.',
  },
}

export const CHAMBER_ORDER: ChamberCode[] = ['GA', 'SC', 'ECOSOC', 'HRC']

export const isChamber = (value: string): value is ChamberCode =>
  (CHAMBER_ORDER as string[]).includes(value)
