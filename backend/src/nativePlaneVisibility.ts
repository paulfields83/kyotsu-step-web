import type { TextbookUnit } from '../../src/domain/textbookSchema'
import { listedForClient } from './nativePlaneRegistry'

type PracticeGroup = { practiceQuestionIds: string[] }

export function groupsForClient<T extends PracticeGroup>(groups: T[], nativePlane: boolean): T[] {
  return groups.map(group => {
    const visible = group.practiceQuestionIds.filter(id => listedForClient(id, nativePlane))
    return visible.length === group.practiceQuestionIds.length ? group : { ...group, practiceQuestionIds: visible }
  })
}

export function textbookForClient(unit: TextbookUnit, nativePlane: boolean): TextbookUnit {
  return {
    ...unit,
    sections: unit.sections.map(section => section.knowledgeGroups
      ? { ...section, knowledgeGroups: groupsForClient(section.knowledgeGroups, nativePlane) }
      : section),
  }
}
