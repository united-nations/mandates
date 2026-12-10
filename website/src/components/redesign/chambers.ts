/**
 * The four chambers: photos (with credits and licences; the credits file of
 * public/images/chambers/) and one plain paragraph on each body.
 *
 * Photos were downloaded on 4 December 2026 and resized to at most 1800 px
 * wide (the General Assembly photo is cropped: the lower part with a TV
 * camera is cut off). Always show `credit` with the photo.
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
      width: 1800,
      height: 608,
      alt: 'The empty General Assembly Hall in New York: the gold wall with the UN emblem above the podium, under the dome lights.',
      credit:
        'Photo: Lusi Lindwurm / Wikimedia Commons, CC BY-SA 4.0 (cropped)',
      licence: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:NYC24-158_UN.jpg',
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
      width: 1800,
      height: 1440,
      alt: 'The empty Security Council Chamber: the horseshoe table under the large mural by Per Krohg.',
      credit: 'Photo: Jdforrester / Wikimedia Commons, CC BY 4.0',
      licence: 'CC BY 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:United_Nations_Headquarters_-_Security_Council_chamber,_straight-on_view.jpg',
      focus: '50% 40%',
      caveat:
        'The Per Krohg mural is under copyright until the end of 2035; the CC licence covers the photo only. UN Photo UN71007062 (UN Photo/Paulo Filgueiras) is the alternative.',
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
      width: 1800,
      height: 1200,
      alt: 'The Economic and Social Council Chamber seen from the gallery, with its open ceiling of ducts and lamps.',
      credit: 'Photo: MusikAnimal / Wikimedia Commons, CC BY-SA 4.0',
      licence: 'CC BY-SA 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:United_Nations_Economic_and_Social_Council_chamber_New_York_City.JPG',
      focus: '50% 35%',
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
      width: 1200,
      height: 800,
      alt: 'The empty Human Rights Council room in Geneva under the coloured ceiling by Miquel Barceló.',
      credit: 'UN Photo/Jean Marc Ferré',
      licence: 'UN Photo terms of use',
      licenceUrl: null,
      sourceUrl: 'https://media.un.org/photo/en/asset/oun7/oun771036',
      focus: '50% 30%',
      caveat:
        'This is the public preview (1200 px) with a UN Photo watermark in the top right. Download the full file from the asset page (manual step, accept the terms) and replace it before production.',
    },
    about:
      'The Human Rights Council is a body of 47 Member States elected by the General Assembly. It meets in Geneva at least three times a year. It sets up independent experts and commissions of inquiry, reviews every Member State in the Universal Periodic Review, and asks the High Commissioner for Human Rights and the Secretary-General for reports.',
  },
}

export const CHAMBER_ORDER: ChamberCode[] = ['GA', 'SC', 'ECOSOC', 'HRC']

export const isChamber = (value: string): value is ChamberCode =>
  (CHAMBER_ORDER as string[]).includes(value)
