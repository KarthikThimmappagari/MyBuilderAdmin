import Component from './component';
import Crypto from './crypto';
import ECommerce from './eCommerce';
import Finance from './finance';
import Modal from './modal';
import Music from './music';
import News from './news';
import Project from './project';
import Share from './share';
import Vendor from './vendor';

export const AllScreens = {
  ...Component,
  ...Crypto,
  ...ECommerce,
  ...Finance,
  ...Music,
  ...News,
  ...Project,
  ...Share,
  ...Vendor,
};

export const ModalScreens = {
  ...Modal,
};
