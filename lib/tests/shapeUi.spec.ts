import Shape from '@/ui/shape';

describe('Shape UI', () => {
  let shapeUi;
  let actions;

  beforeEach(() => {
    shapeUi = new Shape(document.createElement('div'), {
      locale: { localize: (text) => text },
      makeSvgIcon: () => '',
      menuBarPosition: 'bottom',
      usageStatistics: false,
    });
    actions = {
      changeShape: jest.fn(),
      setDrawingShape: jest.fn(),
    };
    shapeUi.actions = actions;
    shapeUi.type = 'rect';
  });

  it('should update drawing shape defaults when fill color changes', () => {
    shapeUi._changeFillColorHandler('#112233');

    expect(actions.changeShape).toHaveBeenCalledWith({ fill: '#112233' });
    expect(actions.setDrawingShape).toHaveBeenCalledWith(
      'rect',
      expect.objectContaining({ fill: '#112233' })
    );
  });
});
