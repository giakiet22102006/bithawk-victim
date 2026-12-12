import { userRepository } from '../repositories/user.repository.js';
import type { SettingsBody } from '../rules/requests/user.request.js';

export const userService = {
  updateSettings: (id: string, settings: SettingsBody) => userRepository.update(id, settings),
};
